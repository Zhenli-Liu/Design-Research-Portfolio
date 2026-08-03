export type PairedItem = {
  label: string;
  text: string;
};

export type ResearchCase = {
  slug: string;
  category: string;
  title: string;
  homeSummary: string;
  outcome: string;
  findings: PairedItem[];
  roles: PairedItem[];
  partners: string;
  methods: PairedItem[];
  coverKey: string | null;
  visual: "aesthetic" | "mix" | "ai" | "matrix";
  sortOrder: number;
  updatedAt: string;
  updatedBy: string | null;
};

export type ResearchSkill = {
  slug: string;
  code: string;
  name: string;
  summary: string;
  markdown: string;
  fileKey: string | null;
  fileName: string | null;
  fileType: "md" | "zip";
  isPublic: boolean;
  sortOrder: number;
  updatedAt: string;
  updatedBy: string | null;
};

export type CaseUpdate = Pick<
  ResearchCase,
  | "title"
  | "homeSummary"
  | "outcome"
  | "findings"
  | "roles"
  | "partners"
  | "methods"
>;

export type MemberPermissions = {
  caseEdit: boolean;
  imageReplace: boolean;
  skillUpload: boolean;
};

export type MemberRole = "owner" | "editor" | "viewer";

/**
 * 成员分类：
 * - team   研究团队成员，可进入所有页面的编辑模式
 * - collab 共创合作者，仅可编辑 caseSlugs 中被授权的案例
 */
export type MemberCategory = "team" | "collab";

export type MemberUser = {
  email: string;
  name: string;
  /** 职能 / 所属团队，显示在首页「共创合作者」板块 */
  org: string;
  /** 头像 URL（Vercel Blob 或 /avatars 静态文件） */
  avatarKey: string | null;
  role: MemberRole;
  category: MemberCategory;
  /** 共创合作者被授权可编辑的案例 slug；team 成员忽略此字段 */
  caseSlugs: string[];
  permissions: MemberPermissions;
  status: "active" | "disabled";
};

export type AccessRequestStatus = "pending" | "approved" | "rejected";

export type AccessRequest = {
  id: number;
  email: string;
  name: string | null;
  note: string | null;
  source: string;
  status: AccessRequestStatus;
  createdAt: string;
};
