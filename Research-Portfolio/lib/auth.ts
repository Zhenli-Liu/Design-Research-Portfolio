import { cookies } from "next/headers";
import {
  cleanupExpiredAuthData,
  clearLoginFailures,
  countRecentLoginFailures,
  createMemberSession,
  deleteMemberSession,
  getMemberByEmail,
  getMemberBySessionHash,
  recordLoginAttempt,
  writeAuditLog,
} from "./data";
import type { MemberPermissions, MemberUser } from "./types";

const SESSION_COOKIE = "design_research_session";
const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;
const MAX_LOGIN_ATTEMPTS = 5;

function getPasswordHash() {
  return process.env.APP_PASSWORD_HASH ?? "";
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return bytesToHex(new Uint8Array(digest));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

async function verifySharedPassword(password: string) {
  const encoded = getPasswordHash();
  const [scheme, iterationText, saltText, expectedText] = encoded.split("$");
  if (
    scheme !== "pbkdf2_sha256" ||
    !iterationText ||
    !saltText ||
    !expectedText
  ) {
    return false;
  }
  const iterations = Number(iterationText);
  if (!Number.isSafeInteger(iterations) || iterations < 200_000) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const derived = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        iterations,
        salt: base64ToBytes(saltText),
      },
      key,
      256,
    );
    return constantTimeEqual(
      new Uint8Array(derived),
      base64ToBytes(expectedText),
    );
  } catch {
    return false;
  }
}

function isEditor(member: MemberUser | null) {
  return Boolean(
    member &&
      (member.permissions.caseEdit ||
        member.permissions.imageReplace ||
        member.permissions.skillUpload),
  );
}

async function currentSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

export async function getViewer() {
  const token = await currentSessionToken();
  const user = token
    ? await getMemberBySessionHash(await sha256(token))
    : null;
  return { user, isEditor: isEditor(user) };
}

function requestFingerprint(request: Request, email: string) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0];
  const address =
    request.headers.get("cf-connecting-ip") ?? forwarded?.trim() ?? "unknown";
  return sha256(`${email}|${address}`);
}

export async function loginMember(
  request: Request,
  emailInput: string,
  password: string,
) {
  const email = emailInput.trim().toLowerCase();
  if (
    !email ||
    email.length > 254 ||
    !email.includes("@") ||
    !password ||
    password.length > 200
  ) {
    return {
      ok: false as const,
      status: 400,
      error: "请输入有效的登录邮箱和密码。",
    };
  }
  if (!getPasswordHash()) {
    return {
      ok: false as const,
      status: 503,
      error: "成员登录尚未完成服务端配置。",
    };
  }

  await cleanupExpiredAuthData();
  const identifier = await requestFingerprint(request, email);
  if ((await countRecentLoginFailures(identifier)) >= MAX_LOGIN_ATTEMPTS) {
    return {
      ok: false as const,
      status: 429,
      error: "尝试次数过多，请 15 分钟后再试。",
    };
  }

  const [member, passwordMatches] = await Promise.all([
    getMemberByEmail(email),
    verifySharedPassword(password),
  ]);
  if (!member || member.status !== "active" || !passwordMatches) {
    await recordLoginAttempt(identifier, false);
    await writeAuditLog({
      actorEmail: member?.email ?? null,
      action: "auth.login_failed",
      target: email,
    });
    return {
      ok: false as const,
      status: 401,
      error: "邮箱不在启用名单中，或密码不正确。",
    };
  }

  await clearLoginFailures(identifier);
  await recordLoginAttempt(identifier, true);
  const tokenBytes = new Uint8Array(32);
  crypto.getRandomValues(tokenBytes);
  const token = bytesToBase64Url(tokenBytes);
  const expiresAt = new Date(
    Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  ).toISOString();
  await createMemberSession({
    tokenHash: await sha256(token),
    memberEmail: member.email,
    expiresAt,
    userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
  });
  await writeAuditLog({
    actorEmail: member.email,
    action: "auth.login",
    target: member.role,
  });
  return { ok: true as const, member, token, expiresAt };
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

export async function requireEditor(
  request: Request,
  permission: keyof MemberPermissions,
) {
  if (!sameOrigin(request)) {
    return {
      ok: false as const,
      response: Response.json(
        { error: "请求来源未通过安全校验。" },
        { status: 403 },
      ),
    };
  }
  const { user } = await getViewer();
  if (!user) {
    return {
      ok: false as const,
      response: Response.json(
        { error: "请先登录后再执行此操作。" },
        { status: 401 },
      ),
    };
  }
  if (!user.permissions[permission]) {
    return {
      ok: false as const,
      response: Response.json(
        { error: "当前成员角色没有执行此操作的权限。" },
        { status: 403 },
      ),
    };
  }
  return { ok: true as const, user };
}

export function sessionCookie(request: Request, token: string) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
}

export function expiredSessionCookie(request: Request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function logoutMember() {
  const token = await currentSessionToken();
  if (!token) return null;
  const email = await deleteMemberSession(await sha256(token));
  if (email) {
    await writeAuditLog({
      actorEmail: email,
      action: "auth.logout",
    });
  }
  return email;
}

export function safeReturnPath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  try {
    const url = new URL(value, "https://app.local");
    if (url.origin !== "https://app.local") return "/";
    if (url.pathname.startsWith("/api/auth")) return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
