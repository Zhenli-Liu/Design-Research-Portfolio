import { getViewer } from "@/lib/auth";
import {
  createAccessRequest,
  listAccessRequests,
  resolveAccessRequest,
} from "@/lib/members";

async function requireTeamAdmin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return { ok: false as const, response: Response.json({ error: "请求来源未通过安全校验。" }, { status: 403 }) };
  }
  const { user } = await getViewer();
  if (!user || user.category !== "team" || !user.permissions.caseEdit) {
    return { ok: false as const, response: Response.json({ error: "仅研究团队成员可处理新用户申请。" }, { status: 403 }) };
  }
  return { ok: true as const, user };
}

export async function GET(request: Request) {
  const guard = await requireTeamAdmin(request);
  if (!guard.ok) return guard.response;
  return Response.json({ requests: await listAccessRequests() });
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 公开入口：登录页「申请访问」提交（无需登录） */
export async function POST(request: Request) {
  const body = (await request.json()) as {
    email?: string;
    name?: string;
    note?: string;
  };
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!emailPattern.test(email) || email.length > 254) {
    return Response.json({ error: "请输入有效的邮箱地址。" }, { status: 400 });
  }
  await createAccessRequest({
    email,
    name: String(body.name ?? "").trim().slice(0, 80) || undefined,
    note: String(body.note ?? "").trim().slice(0, 300) || undefined,
    source: "login",
  });
  return Response.json({ ok: true, message: "申请已提交，研究团队审核后将开通访问。" });
}

/** 批准（approveAs: team | collab）或拒绝（approveAs: null） */
export async function PATCH(request: Request) {
  const guard = await requireTeamAdmin(request);
  if (!guard.ok) return guard.response;
  const body = (await request.json()) as {
    id?: number;
    approveAs?: "team" | "collab" | null;
  };
  if (typeof body.id !== "number") {
    return Response.json({ error: "提交内容格式不正确。" }, { status: 400 });
  }
  const approveAs =
    body.approveAs === "team" || body.approveAs === "collab"
      ? body.approveAs
      : null;
  try {
    await resolveAccessRequest({
      id: body.id,
      approveAs,
      actorEmail: guard.user.email,
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "处理失败。" },
      { status: 409 },
    );
  }
  return Response.json({ ok: true });
}
