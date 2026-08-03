import { getCase, updateCase, writeAuditLog } from "@/lib/data";
import { requireEditor } from "@/lib/auth";
import { canEditCase } from "@/lib/members";
import { validateCaseUpdate } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const researchCase = await getCase(slug);
  return researchCase
    ? Response.json({ case: researchCase })
    : Response.json({ error: "案例不存在。" }, { status: 404 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const auth = await requireEditor(request, "caseEdit");
  if (!auth.ok) return auth.response;
  const { slug } = await params;
  // 共创合作者仅可编辑被研究团队授权的案例
  if (!canEditCase(auth.user, slug)) {
    return Response.json(
      { error: "该案例未对当前共创合作者开放编辑，请联系研究团队授权。" },
      { status: 403 },
    );
  }
  try {
    const payload = validateCaseUpdate(await request.json());
    const researchCase = await updateCase(slug, payload, auth.user.email);
    await writeAuditLog({
      actorEmail: auth.user.email,
      action: "case.update",
      target: slug,
      detail: { title: payload.title },
    });
    return researchCase
      ? Response.json({ case: researchCase })
      : Response.json({ error: "案例不存在。" }, { status: 404 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "保存失败。" },
      { status: 400 },
    );
  }
}
