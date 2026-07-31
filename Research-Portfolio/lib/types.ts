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

export type MemberUser = {
  email: string;
  name: string;
  role: MemberRole;
  permissions: MemberPermissions;
  status: "active" | "disabled";
};
