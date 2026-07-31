import { getCase, updateCase, writeAuditLog } from "@/lib/data";
import { requireEditor } from "@/lib/auth";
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
  try {
    const { slug } = await params;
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
