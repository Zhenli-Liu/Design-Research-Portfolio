import { put } from "@vercel/blob";
import { requireEditor } from "@/lib/auth";
import { canEditCase } from "@/lib/members";
import {
  getCase,
  updateCaseCover,
  writeAuditLog,
} from "@/lib/data";

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const auth = await requireEditor(request, "imageReplace");
  if (!auth.ok) return auth.response;

  const { slug } = await params;
  // 共创合作者仅可替换被授权案例的主图
  if (!canEditCase(auth.user, slug)) {
    return Response.json(
      { error: "该案例未对当前共创合作者开放编辑，请联系研究团队授权。" },
      { status: 403 },
    );
  }
  if (!(await getCase(slug))) {
    return Response.json({ error: "案例不存在。" }, { status: 404 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json(
      { error: "图片上传请求格式不正确。" },
      { status: 400 },
    );
  }
  const image = form.get("image");
  if (!(image instanceof File)) {
    return Response.json({ error: "请选择图片文件。" }, { status: 400 });
  }
  if (!allowedTypes.has(image.type)) {
    return Response.json(
      { error: "仅支持 PNG、JPG、WebP 与 GIF 图片。" },
      { status: 415 },
    );
  }
  if (image.size > 4 * 1024 * 1024) {
    return Response.json(
      { error: "图片不可超过 4 MB。" },
      { status: 413 },
    );
  }

  const pathname = `case-images/${slug}/${crypto.randomUUID()}.${
    extensions[image.type]
  }`;
  const blob = await put(pathname, image, {
    access: "public",
    addRandomSuffix: false,
    contentType: image.type,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  const researchCase = await updateCaseCover(
    slug,
    blob.url,
    auth.user.email,
  );
  await writeAuditLog({
    actorEmail: auth.user.email,
    action: "case.cover_replace",
    target: slug,
    detail: {
      url: blob.url,
      contentType: image.type,
      size: image.size,
      originalName: image.name.slice(0, 180),
    },
  });
  return Response.json({ case: researchCase });
}
