import { getSql } from "./db";
import { writeAuditLog } from "./data";
import type {
  AccessRequest,
  MemberCategory,
  MemberUser,
} from "./types";

/** 分类对应的默认权限 */
function defaultPermissions(category: MemberCategory) {
  return category === "team"
    ? { caseEdit: true, imageReplace: true, skillUpload: true }
    : { caseEdit: true, imageReplace: true, skillUpload: false };
}

function rowToMember(row: Record<string, unknown>): MemberUser {
  return {
    email: String(row.email),
    name: String(row.name),
    org: row.org ? String(row.org) : "",
    avatarKey: row.avatar_key ? String(row.avatar_key) : null,
    role: row.role as MemberUser["role"],
    category: (row.category as MemberCategory) ?? "team",
    caseSlugs: JSON.parse(String(row.case_slugs_json ?? "[]")),
    permissions: JSON.parse(String(row.permissions_json)),
    status: row.status as MemberUser["status"],
  };
}

/** 是否允许编辑某个案例：team 全站可编辑；collab 仅授权案例 */
export function canEditCase(user: MemberUser | null, slug: string) {
  if (!user || user.status !== "active" || !user.permissions.caseEdit) {
    return false;
  }
  if (user.category === "team") return true;
  return user.caseSlugs.includes(slug);
}

export async function listMembers(): Promise<MemberUser[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT email, name, org, avatar_key, role, category, case_slugs_json, permissions_json, status
    FROM members ORDER BY category, email`;
  return rows.map(rowToMember);
}

/** 首页「共创合作者」板块的公开数据（不含邮箱），与成员管理同源 */
export async function listCollaborators(): Promise<
  { name: string; org: string; avatarKey: string | null }[]
> {
  const sql = getSql();
  const rows = await sql`
    SELECT name, org, avatar_key
    FROM members
    WHERE category = 'collab' AND status = 'active'
    ORDER BY created_at`;
  return rows.map((row) => ({
    name: String(row.name),
    org: row.org ? String(row.org) : "",
    avatarKey: row.avatar_key ? String(row.avatar_key) : null,
  }));
}

export async function addMember(input: {
  email: string;
  name: string;
  org?: string;
  avatarKey?: string | null;
  category: MemberCategory;
  actorEmail: string;
}) {
  const sql = getSql();
  const now = new Date().toISOString();
  const permissions = defaultPermissions(input.category);
  await sql`
    INSERT INTO members
      (email, name, org, avatar_key, role, category, case_slugs_json, permissions_json, status, created_at, updated_at)
    VALUES
      (${input.email}, ${input.name}, ${input.org ?? ""}, ${input.avatarKey ?? null},
       ${input.category === "team" ? "editor" : "viewer"},
       ${input.category}, '[]', ${JSON.stringify(permissions)}, 'active', ${now}, ${now})
    ON CONFLICT (email) DO NOTHING`;
  await writeAuditLog({
    actorEmail: input.actorEmail,
    action: "admin.member_added",
    target: input.email,
    detail: { category: input.category },
  });
}

export async function removeMember(email: string, actorEmail: string) {
  const sql = getSql();
  await sql`DELETE FROM members WHERE email = ${email}`;
  await sql`DELETE FROM member_sessions WHERE member_email = ${email}`;
  await writeAuditLog({
    actorEmail,
    action: "admin.member_removed",
    target: email,
  });
}

/** 更新共创合作者的案例授权（team 成员调用无效果） */
export async function setMemberCaseSlugs(
  email: string,
  caseSlugs: string[],
  actorEmail: string,
) {
  const sql = getSql();
  const now = new Date().toISOString();
  await sql`
    UPDATE members
    SET case_slugs_json = ${JSON.stringify(caseSlugs)}, updated_at = ${now}
    WHERE email = ${email} AND category = 'collab'`;
  await writeAuditLog({
    actorEmail,
    action: "admin.case_grants_updated",
    target: email,
    detail: { caseSlugs },
  });
}

export async function listAccessRequests(): Promise<AccessRequest[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, email, name, note, source, status, created_at
    FROM access_requests WHERE status = 'pending' ORDER BY created_at`;
  return rows.map((row) => ({
    id: Number(row.id),
    email: String(row.email),
    name: row.name ? String(row.name) : null,
    note: row.note ? String(row.note) : null,
    source: String(row.source),
    status: row.status as AccessRequest["status"],
    createdAt: String(row.created_at),
  }));
}

/** 登录页「申请访问」入口写入的待审记录 */
export async function createAccessRequest(input: {
  email: string;
  name?: string;
  note?: string;
  source?: string;
}) {
  const sql = getSql();
  const now = new Date().toISOString();
  await sql`
    INSERT INTO access_requests (email, name, note, source, status, created_at)
    SELECT ${input.email}, ${input.name ?? null}, ${input.note ?? null},
           ${input.source ?? "login"}, 'pending', ${now}
    WHERE NOT EXISTS (
      SELECT 1 FROM access_requests
      WHERE email = ${input.email} AND status = 'pending')`;
}

export async function resolveAccessRequest(input: {
  id: number;
  approveAs: MemberCategory | null; // null = 拒绝
  actorEmail: string;
}) {
  const sql = getSql();
  const rows = await sql`
    SELECT id, email, name FROM access_requests
    WHERE id = ${input.id} AND status = 'pending'`;
  if (rows.length === 0) throw new Error("该申请不存在或已被处理。");
  const request = rows[0];
  if (input.approveAs) {
    await addMember({
      email: String(request.email),
      name: request.name ? String(request.name) : String(request.email),
      category: input.approveAs,
      actorEmail: input.actorEmail,
    });
  }
  await sql`
    UPDATE access_requests
    SET status = ${input.approveAs ? "approved" : "rejected"}
    WHERE id = ${input.id}`;
  await writeAuditLog({
    actorEmail: input.actorEmail,
    action: input.approveAs
      ? "admin.request_approved"
      : "admin.request_rejected",
    target: String(request.email),
    detail: input.approveAs ? { category: input.approveAs } : undefined,
  });
}
