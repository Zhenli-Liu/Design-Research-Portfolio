import { put } from "@vercel/blob";
import { strFromU8, unzipSync } from "fflate";
import { requireEditor } from "@/lib/auth";
import {
  getSkill,
  listSkills,
  upsertSkill,
  writeAuditLog,
} from "@/lib/data";
import { slugify } from "@/lib/validation";

const maxMarkdown = 1024 * 1024;
const maxZip = 4 * 1024 * 1024;

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function findSkillMarkdown(files: Record<string, Uint8Array>) {
  const entry = Object.entries(files).find(([name]) => {
    const base = name.split("/").pop()?.toLowerCase();
    return base === "skill.md";
  });
  if (!entry) throw new Error("ZIP 中未找到 SKILL.md。");
  return strFromU8(entry[1]);
}

export async function GET() {
  return Response.json({ skills: await listSkills() });
}

export async function POST(request: Request) {
  const auth = await requireEditor(request, "skillUpload");
  if (!auth.ok) return auth.response;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("请选择 .md 或 .zip 文件。");

    const extension = file.name.split(".").pop()?.toLowerCase();
    if (extension !== "md" && extension !== "zip") {
      return Response.json(
        { error: "技能文件仅支持 .md 与 .zip。" },
        { status: 415 },
      );
    }
    if (
      (extension === "md" && file.size > maxMarkdown) ||
      (extension === "zip" && file.size > maxZip)
    ) {
      return Response.json(
        {
          error:
            extension === "md"
              ? "Markdown 文件不可超过 1 MB。"
              : "ZIP 技能包不可超过 4 MB。",
        },
        { status: 413 },
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const markdown =
      extension === "md" ? strFromU8(bytes) : findSkillMarkdown(unzipSync(bytes));
    if (!markdown.trim()) throw new Error("SKILL.md 内容为空。");
    if (markdown.length > maxMarkdown) {
      throw new Error("SKILL.md 解压后不可超过 1 MB。");
    }

    const targetSlug = readText(form.get("targetSlug"));
    const existing = targetSlug ? await getSkill(targetSlug) : null;
    const name = readText(form.get("name")) || existing?.name;
    const summary = readText(form.get("summary")) || existing?.summary;
    if (!name || !summary) {
      throw new Error("新增技能时必须填写技能名称与用途摘要。");
    }

    const slug = existing?.slug ?? slugify(name);
    const skills = await listSkills(false);
    const sortOrder =
      existing?.sortOrder ??
      Math.max(0, ...skills.map((skill) => skill.sortOrder)) + 1;
    const code =
      existing?.code ?? `SK-${String(sortOrder).padStart(3, "0")}`;
    const pathname = `skills/${slug}/${crypto.randomUUID()}.${extension}`;
    const blob = await put(pathname, file, {
      access: "public",
      addRandomSuffix: false,
      contentType:
        extension === "md" ? "text/markdown; charset=utf-8" : "application/zip",
    });

    const skill = await upsertSkill(
      {
        slug,
        code,
        name,
        summary,
        markdown,
        fileKey: blob.url,
        fileName: file.name.slice(0, 180),
        fileType: extension,
        isPublic: true,
        sortOrder,
      },
      auth.user.email,
    );
    await writeAuditLog({
      actorEmail: auth.user.email,
      action: existing ? "skill.replace" : "skill.create",
      target: slug,
      detail: {
        fileType: extension,
        fileName: file.name.slice(0, 180),
        url: blob.url,
      },
    });
    return Response.json({ skill }, { status: existing ? 200 : 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "技能上传失败。" },
      { status: 400 },
    );
  }
}
