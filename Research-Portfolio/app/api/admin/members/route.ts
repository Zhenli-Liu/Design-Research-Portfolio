import { getViewer } from "@/lib/auth";
import {
  addMember,
  listMembers,
  removeMember,
  setMemberCaseSlugs,
} from "@/lib/members";
import type { MemberUser } from "@/lib/types";

/** 仅研究团队成员（team）可访问成员管理接口 */
async function requireTeamAdmin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return { ok: false as const, response: Response.json({ error: "请求来源未通过安全校验。" }, { status: 403 }) };
  }
  const { user } = await getViewer();
  if (!user) {
    return { ok: false as const, response: Response.json({ error: "请先登录后再执行此操作。" }, { status: 401 }) };
  }
  if (user.category !== "team" || !user.permissions.caseEdit) {
    return { ok: false as const, response: Response.json({ error: "仅研究团队成员可管理白名单。" }, { status: 403 }) };
  }
  return { ok: true as const, user };
}

export async function GET(request: Request) {
  const guard = await requireTeamAdmin(request);
  if (!guard.ok) return guard.response;
  return Response.json({ members: await listMembers() });
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const guard = await requireTeamAdmin(request);
  if (!guard.ok) return guard.response;
  const body = (await request.json()) as Partial<MemberUser>;
  const email = String(body.email ?? "").trim().toLowerCase();
  const category = body.category === "collab" ? "collab" : "team";
  if (!emailPattern.test(email) || email.length > 254) {
    return Response.json({ error: "请输入有效的邮箱地址。" }, { status: 400 });
  }
  const members = await listMembers();
  if (members.some((member) => member.email === email)) {
    return Response.json({ error: "该邮箱已在白名单中。" }, { status: 409 });
  }
  await addMember({
    email,
    name: String(body.name ?? "").trim() || email,
    category,
    actorEmail: guard.user.email,
  });
  return Response.json({ ok: true });
}

export async function PATCH(request: Request) {
  const guard = await requireTeamAdmin(request);
  if (!guard.ok) return guard.response;
  const body = (await request.json()) as {
    email?: string;
    caseSlugs?: string[];
  };
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!email || !Array.isArray(body.caseSlugs)) {
    return Response.json({ error: "提交内容格式不正确。" }, { status: 400 });
  }
  const caseSlugs = body.caseSlugs
    .filter((slug) => typeof slug === "string")
    .slice(0, 50);
  await setMemberCaseSlugs(email, caseSlugs, guard.user.email);
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const guard = await requireTeamAdmin(request);
  if (!guard.ok) return guard.response;
  const body = (await request.json()) as { email?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!email) {
    return Response.json({ error: "提交内容格式不正确。" }, { status: 400 });
  }
  if (email === guard.user.email) {
    return Response.json({ error: "不能移除当前登录的账号。" }, { status: 400 });
  }
  await removeMember(email, guard.user.email);
  return Response.json({ ok: true });
}
