import { memberWhitelist } from "@/config/member-whitelist";
import { getSql } from "./db";
import { seedCases, seedSkills } from "./seed";
import type {
  CaseUpdate,
  MemberCategory,
  MemberPermissions,
  MemberRole,
  MemberUser,
  PairedItem,
  ResearchCase,
  ResearchSkill,
} from "./types";

type CaseRow = {
  slug: string;
  category: string;
  title: string;
  home_summary: string;
  outcome: string;
  findings_json: string;
  roles_json: string;
  partners: string;
  methods_json: string;
  cover_key: string | null;
  visual: ResearchCase["visual"];
  sort_order: number;
  updated_at: string;
  updated_by: string | null;
};

type SkillRow = {
  slug: string;
  code: string;
  name: string;
  summary: string;
  markdown: string;
  file_key: string | null;
  file_name: string | null;
  file_type: "md" | "zip";
  is_public: boolean;
  sort_order: number;
  updated_at: string;
  updated_by: string | null;
};

type MemberRow = {
  email: string;
  name: string;
  org: string | null;
  avatar_key: string | null;
  role: MemberRole;
  category: MemberCategory | null;
  case_slugs_json: string | null;
  permissions_json: string;
  status: "active" | "disabled";
};

type SessionMemberRow = MemberRow & {
  expires_at: string;
};

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS cases (
    slug TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    home_summary TEXT NOT NULL,
    outcome TEXT NOT NULL,
    findings_json TEXT NOT NULL,
    roles_json TEXT NOT NULL,
    partners TEXT NOT NULL,
    methods_json TEXT NOT NULL,
    cover_key TEXT,
    visual TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    updated_by TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS cases_sort_order_idx ON cases (sort_order)",
  `CREATE TABLE IF NOT EXISTS skills (
    slug TEXT PRIMARY KEY,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    summary TEXT NOT NULL,
    markdown TEXT NOT NULL,
    file_key TEXT,
    file_name TEXT,
    file_type TEXT NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    updated_by TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS skills_sort_order_idx ON skills (sort_order)",
  `CREATE TABLE IF NOT EXISTS members (
    email TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    permissions_json TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS idx_members_status ON members (status)",
  // 成员分类与案例授权（幂等，等价于 migrations/2026-08-03-member-admin.sql）
  "ALTER TABLE members ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'team'",
  "ALTER TABLE members ADD COLUMN IF NOT EXISTS case_slugs_json TEXT NOT NULL DEFAULT '[]'",
  "ALTER TABLE members ADD COLUMN IF NOT EXISTS org TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE members ADD COLUMN IF NOT EXISTS avatar_key TEXT",
  `CREATE TABLE IF NOT EXISTS access_requests (
    id BIGSERIAL PRIMARY KEY,
    email TEXT NOT NULL,
    name TEXT,
    note TEXT,
    source TEXT NOT NULL DEFAULT 'login',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS idx_access_requests_status ON access_requests (status, created_at)",
  `CREATE TABLE IF NOT EXISTS member_sessions (
    token_hash TEXT PRIMARY KEY,
    member_email TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    user_agent TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS idx_member_sessions_email ON member_sessions (member_email)",
  "CREATE INDEX IF NOT EXISTS idx_member_sessions_expires ON member_sessions (expires_at)",
  `CREATE TABLE IF NOT EXISTS login_attempts (
    id BIGSERIAL PRIMARY KEY,
    identifier TEXT NOT NULL,
    succeeded BOOLEAN NOT NULL,
    created_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS idx_login_attempts_identifier_created ON login_attempts (identifier, created_at)",
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_email TEXT,
    action TEXT NOT NULL,
    target TEXT,
    detail_json TEXT,
    created_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at)",
];

let initialization: Promise<void> | null = null;

export async function ensureData() {
  if (initialization) return initialization;

  initialization = (async () => {
    const sql = getSql();
    for (const statement of schemaStatements) {
      await sql.unsafe(statement);
    }

    for (const item of seedCases) {
      await sql`
        INSERT INTO cases (
          slug, category, title, home_summary, outcome, findings_json,
          roles_json, partners, methods_json, cover_key, visual,
          sort_order, updated_at, updated_by
        ) VALUES (
          ${item.slug}, ${item.category}, ${item.title}, ${item.homeSummary},
          ${item.outcome}, ${JSON.stringify(item.findings)},
          ${JSON.stringify(item.roles)}, ${item.partners},
          ${JSON.stringify(item.methods)}, ${item.coverKey}, ${item.visual},
          ${item.sortOrder}, ${item.updatedAt}, ${item.updatedBy}
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }

    for (const item of seedSkills) {
      await sql`
        INSERT INTO skills (
          slug, code, name, summary, markdown, file_key, file_name,
          file_type, is_public, sort_order, updated_at, updated_by
        ) VALUES (
          ${item.slug}, ${item.code}, ${item.name}, ${item.summary},
          ${item.markdown}, ${item.fileKey}, ${item.fileName}, ${item.fileType},
          ${item.isPublic}, ${item.sortOrder}, ${item.updatedAt}, ${item.updatedBy}
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }

    for (const member of memberWhitelist) {
      const now = new Date().toISOString();
      await sql`
        INSERT INTO members (
          email, name, org, avatar_key, role, category, case_slugs_json,
          permissions_json, status, created_at, updated_at
        ) VALUES (
          ${member.email.toLowerCase()}, ${member.name}, ${member.org},
          ${member.avatarKey}, ${member.role},
          ${member.category}, ${JSON.stringify(member.caseSlugs)},
          ${JSON.stringify(member.permissions)}, ${member.status}, ${now}, ${now}
        )
        ON CONFLICT (email) DO UPDATE SET
          name = EXCLUDED.name,
          role = EXCLUDED.role,
          category = EXCLUDED.category,
          permissions_json = EXCLUDED.permissions_json,
          status = EXCLUDED.status,
          updated_at = EXCLUDED.updated_at
      `;
    }
  })().catch((error) => {
    initialization = null;
    throw error;
  });

  return initialization;
}

function safePermissions(json: string): MemberPermissions {
  try {
    const value = JSON.parse(json) as Partial<MemberPermissions>;
    return {
      caseEdit: value.caseEdit === true,
      imageReplace: value.imageReplace === true,
      skillUpload: value.skillUpload === true,
    };
  } catch {
    return { caseEdit: false, imageReplace: false, skillUpload: false };
  }
}

function safeCaseSlugs(json: string | null): string[] {
  try {
    const value = JSON.parse(json ?? "[]");
    return Array.isArray(value)
      ? value.filter((item) => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function toMember(row: MemberRow): MemberUser {
  return {
    email: row.email,
    name: row.name,
    org: row.org ?? "",
    avatarKey: row.avatar_key,
    role: row.role,
    category: row.category === "collab" ? "collab" : "team",
    caseSlugs: safeCaseSlugs(row.case_slugs_json),
    permissions: safePermissions(row.permissions_json),
    status: row.status,
  };
}

export async function getMemberByEmail(
  email: string,
): Promise<MemberUser | null> {
  await ensureData();
  const sql = getSql();
  const rows = await sql<MemberRow[]>`
    SELECT email, name, org, avatar_key, role, category, case_slugs_json, permissions_json, status
    FROM members
    WHERE email = ${email}
    LIMIT 1
  `;
  return rows[0] ? toMember(rows[0]) : null;
}

export async function getMemberBySessionHash(
  tokenHash: string,
): Promise<MemberUser | null> {
  await ensureData();
  const sql = getSql();
  const now = new Date().toISOString();
  const rows = await sql<SessionMemberRow[]>`
    SELECT
      m.email, m.name, m.org, m.avatar_key, m.role, m.category, m.case_slugs_json,
      m.permissions_json, m.status, s.expires_at
    FROM member_sessions s
    JOIN members m ON m.email = s.member_email
    WHERE
      s.token_hash = ${tokenHash}
      AND s.expires_at > ${now}
      AND m.status = 'active'
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;

  await sql`
    UPDATE member_sessions
    SET last_seen_at = ${now}
    WHERE token_hash = ${tokenHash}
  `;
  return toMember(row);
}

export async function createMemberSession(input: {
  tokenHash: string;
  memberEmail: string;
  expiresAt: string;
  userAgent: string | null;
}) {
  await ensureData();
  const sql = getSql();
  const now = new Date().toISOString();
  await sql`
    INSERT INTO member_sessions (
      token_hash, member_email, created_at, expires_at, last_seen_at, user_agent
    ) VALUES (
      ${input.tokenHash}, ${input.memberEmail}, ${now}, ${input.expiresAt},
      ${now}, ${input.userAgent}
    )
  `;
}

export async function deleteMemberSession(tokenHash: string) {
  await ensureData();
  const sql = getSql();
  const rows = await sql<{ member_email: string }[]>`
    DELETE FROM member_sessions
    WHERE token_hash = ${tokenHash}
    RETURNING member_email
  `;
  return rows[0]?.member_email ?? null;
}

export async function cleanupExpiredAuthData() {
  await ensureData();
  const sql = getSql();
  const now = new Date().toISOString();
  const attemptsBefore = new Date(
    Date.now() - 24 * 60 * 60 * 1000,
  ).toISOString();
  await Promise.all([
    sql`DELETE FROM member_sessions WHERE expires_at <= ${now}`,
    sql`DELETE FROM login_attempts WHERE created_at < ${attemptsBefore}`,
  ]);
}

export async function countRecentLoginFailures(identifier: string) {
  await ensureData();
  const sql = getSql();
  const after = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const rows = await sql<{ count: string | number }[]>`
    SELECT COUNT(*) AS count
    FROM login_attempts
    WHERE
      identifier = ${identifier}
      AND succeeded = FALSE
      AND created_at >= ${after}
  `;
  return Number(rows[0]?.count ?? 0);
}

export async function recordLoginAttempt(
  identifier: string,
  succeeded: boolean,
) {
  await ensureData();
  const sql = getSql();
  await sql`
    INSERT INTO login_attempts (identifier, succeeded, created_at)
    VALUES (${identifier}, ${succeeded}, ${new Date().toISOString()})
  `;
}

export async function clearLoginFailures(identifier: string) {
  await ensureData();
  const sql = getSql();
  await sql`
    DELETE FROM login_attempts
    WHERE identifier = ${identifier} AND succeeded = FALSE
  `;
}

export async function writeAuditLog(input: {
  actorEmail: string | null;
  action: string;
  target?: string | null;
  detail?: Record<string, unknown> | null;
}) {
  await ensureData();
  const sql = getSql();
  await sql`
    INSERT INTO audit_logs (
      actor_email, action, target, detail_json, created_at
    ) VALUES (
      ${input.actorEmail}, ${input.action}, ${input.target ?? null},
      ${input.detail ? JSON.stringify(input.detail) : null},
      ${new Date().toISOString()}
    )
  `;
}

function safeItems(json: string): PairedItem[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value)
      ? value.filter(
          (item) =>
            item &&
            typeof item.label === "string" &&
            typeof item.text === "string",
        )
      : [];
  } catch {
    return [];
  }
}

function toCase(row: CaseRow): ResearchCase {
  return {
    slug: row.slug,
    category: row.category,
    title: row.title,
    homeSummary: row.home_summary,
    outcome: row.outcome,
    findings: safeItems(row.findings_json),
    roles: safeItems(row.roles_json),
    partners: row.partners,
    methods: safeItems(row.methods_json),
    coverKey: row.cover_key,
    visual: row.visual,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

function toSkill(row: SkillRow): ResearchSkill {
  return {
    slug: row.slug,
    code: row.code,
    name: row.name,
    summary: row.summary,
    markdown: row.markdown,
    fileKey: row.file_key,
    fileName: row.file_name,
    fileType: row.file_type,
    isPublic: row.is_public,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

export async function listCases(): Promise<ResearchCase[]> {
  await ensureData();
  const rows = await getSql()<CaseRow[]>`
    SELECT * FROM cases ORDER BY sort_order ASC
  `;
  return rows.map(toCase);
}

export async function getCase(slug: string): Promise<ResearchCase | null> {
  await ensureData();
  const rows = await getSql()<CaseRow[]>`
    SELECT * FROM cases WHERE slug = ${slug} LIMIT 1
  `;
  return rows[0] ? toCase(rows[0]) : null;
}

export async function updateCase(
  slug: string,
  update: CaseUpdate,
  email: string,
): Promise<ResearchCase | null> {
  await ensureData();
  const sql = getSql();
  await sql`
    UPDATE cases SET
      title = ${update.title},
      home_summary = ${update.homeSummary},
      outcome = ${update.outcome},
      findings_json = ${JSON.stringify(update.findings)},
      roles_json = ${JSON.stringify(update.roles)},
      partners = ${update.partners},
      methods_json = ${JSON.stringify(update.methods)},
      updated_at = ${new Date().toISOString()},
      updated_by = ${email}
    WHERE slug = ${slug}
  `;
  return getCase(slug);
}

export async function updateCaseCover(
  slug: string,
  url: string,
  email: string,
) {
  await ensureData();
  const sql = getSql();
  await sql`
    UPDATE cases SET
      cover_key = ${url},
      updated_at = ${new Date().toISOString()},
      updated_by = ${email}
    WHERE slug = ${slug}
  `;
  return getCase(slug);
}

export async function listSkills(publicOnly = true): Promise<ResearchSkill[]> {
  await ensureData();
  const rows = publicOnly
    ? await getSql()<SkillRow[]>`
        SELECT * FROM skills
        WHERE is_public = TRUE
        ORDER BY sort_order ASC
      `
    : await getSql()<SkillRow[]>`
        SELECT * FROM skills ORDER BY sort_order ASC
      `;
  return rows.map(toSkill);
}

export async function getSkill(slug: string): Promise<ResearchSkill | null> {
  await ensureData();
  const rows = await getSql()<SkillRow[]>`
    SELECT * FROM skills
    WHERE slug = ${slug} AND is_public = TRUE
    LIMIT 1
  `;
  return rows[0] ? toSkill(rows[0]) : null;
}

export async function upsertSkill(
  skill: Omit<ResearchSkill, "updatedAt" | "updatedBy">,
  email: string,
) {
  await ensureData();
  const sql = getSql();
  await sql`
    INSERT INTO skills (
      slug, code, name, summary, markdown, file_key, file_name, file_type,
      is_public, sort_order, updated_at, updated_by
    ) VALUES (
      ${skill.slug}, ${skill.code}, ${skill.name}, ${skill.summary},
      ${skill.markdown}, ${skill.fileKey}, ${skill.fileName}, ${skill.fileType},
      ${skill.isPublic}, ${skill.sortOrder}, ${new Date().toISOString()}, ${email}
    )
    ON CONFLICT (slug) DO UPDATE SET
      name = EXCLUDED.name,
      summary = EXCLUDED.summary,
      markdown = EXCLUDED.markdown,
      file_key = EXCLUDED.file_key,
      file_name = EXCLUDED.file_name,
      file_type = EXCLUDED.file_type,
      is_public = EXCLUDED.is_public,
      updated_at = EXCLUDED.updated_at,
      updated_by = EXCLUDED.updated_by
  `;
  return getSkill(skill.slug);
}
