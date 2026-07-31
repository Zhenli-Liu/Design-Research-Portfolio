import { getSkill } from "@/lib/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const skill = await getSkill(slug);
  if (!skill) return new Response("Not found", { status: 404 });

  if (skill.fileKey) {
    const object = await fetch(skill.fileKey);
    if (object.ok && object.body) {
      const headers = new Headers();
      headers.set(
        "content-type",
        object.headers.get("content-type") ??
          (skill.fileType === "zip"
            ? "application/zip"
            : "text/markdown; charset=utf-8"),
      );
      headers.set(
        "content-disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(
          skill.fileName || `${skill.slug}.${skill.fileType}`,
        )}`,
      );
      headers.set("x-content-type-options", "nosniff");
      return new Response(object.body, { headers, status: 200 });
    }
  }

  return new Response(skill.markdown, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "content-disposition": `attachment; filename="${skill.slug}.md"`,
      "x-content-type-options": "nosniff",
    },
  });
}
