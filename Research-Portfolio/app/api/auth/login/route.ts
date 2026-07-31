import {
  loginMember,
  safeReturnPath,
  sessionCookie,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as {
      email?: unknown;
      password?: unknown;
      returnTo?: unknown;
    };
    const email = typeof payload.email === "string" ? payload.email : "";
    const password =
      typeof payload.password === "string" ? payload.password : "";
    const result = await loginMember(request, email, password);
    if (!result.ok) {
      return Response.json(
        { error: result.error },
        {
          status: result.status,
          headers: { "cache-control": "no-store" },
        },
      );
    }

    const returnTo = safeReturnPath(payload.returnTo);
    return Response.json(
      {
        member: {
          email: result.member.email,
          name: result.member.name,
          role: result.member.role,
        },
        returnTo,
      },
      {
        headers: {
          "cache-control": "no-store",
          "set-cookie": sessionCookie(request, result.token),
        },
      },
    );
  } catch {
    return Response.json(
      { error: "登录请求格式不正确。" },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }
}
