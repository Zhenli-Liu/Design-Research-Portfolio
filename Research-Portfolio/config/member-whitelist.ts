import type { MemberUser } from "@/lib/types";

/**
 * 成员白名单。
 *
 * 修改后提交到 GitHub 并重新部署即可生效。统一密码不写在源码中，
 * 只通过 Vercel 的 APP_PASSWORD_HASH 环境变量配置。
 */
export const memberWhitelist: MemberUser[] = [
  {
    email: "zhenli.liu@ninebot.com",
    name: "刘臻莉",
    role: "owner",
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
    permissions: {
      caseEdit: false,
      imageReplace: false,
      skillUpload: false,
    },
    status: "active",
  },
];
