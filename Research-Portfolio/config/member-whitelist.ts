import type { MemberUser } from "@/lib/types";

/**
 * 成员白名单（种子数据，首次部署时写入数据库）。
 *
 * category:
 * - "team"   研究团队成员，可进入所有页面的编辑模式
 * - "collab" 共创合作者，仅可编辑 caseSlugs 中被授权的案例
 *
 * 部署后日常增删成员请直接使用站内 /admin 成员管理页；
 * 本文件仅在数据库中不存在该邮箱时插入（已存在则以 admin 页的修改为准，
 * 但 name/role/category/permissions/status 每次部署会被此处覆盖，
 * caseSlugs 授权不会被覆盖）。
 * 统一密码不写在源码中，只通过 Vercel 的 APP_PASSWORD_HASH 环境变量配置。
 */
export const memberWhitelist: MemberUser[] = [
  {
    email: "zhenli.liu@ninebot.com",
    name: "刘臻莉",
    role: "owner",
    category: "team",
    caseSlugs: [],
    permissions: {
      caseEdit: true,
      imageReplace: true,
      skillUpload: true,
    },
    status: "active",
  },
  {
    email: "junyan.lu@ninebot.com",
    name: "卢俊彦",
    role: "editor",
    category: "team",
    caseSlugs: [],
    permissions: {
      caseEdit: true,
      imageReplace: true,
      skillUpload: true,
    },
    status: "active",
  },
  {
    email: "liuzl0921@gmail.com",
    name: "ChaichaiMao",
    role: "viewer",
    category: "collab",
    caseSlugs: [],
    permissions: {
      caseEdit: false,
      imageReplace: false,
      skillUpload: false,
    },
    status: "active",
  },
];
