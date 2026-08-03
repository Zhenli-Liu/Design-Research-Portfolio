import type { MemberUser } from "@/lib/types";

/**
 * 成员白名单（种子数据，首次部署时写入数据库）。
 *
 * category:
 * - "team"   研究团队成员，可进入所有页面的编辑模式
 * - "collab" 共创合作者，仅可编辑 caseSlugs 中被授权的案例；
 *            org + avatarKey 会显示在首页「共创合作者」板块
 *
 * 部署后日常增删成员请直接使用站内 /admin 成员管理页；
 * 本文件仅在数据库中不存在该邮箱时插入。
 * 统一密码不写在源码中，只通过 Vercel 的 APP_PASSWORD_HASH 环境变量配置。
 */
export const memberWhitelist: MemberUser[] = [
  {
    email: "zhenli.liu@ninebot.com",
    name: "刘臻莉",
    org: "研究设计与方法共创",
    avatarKey: "/avatars/zhenli.png",
    role: "owner",
    category: "team",
    caseSlugs: [],
    permissions: { caseEdit: true, imageReplace: true, skillUpload: true },
    status: "active",
  },
  {
    email: "junyan.lu@ninebot.com",
    name: "卢俊彦",
    org: "审美人群与选择关系",
    avatarKey: "/avatars/junyan.png",
    role: "editor",
    category: "team",
    caseSlugs: [],
    permissions: { caseEdit: true, imageReplace: true, skillUpload: true },
    status: "active",
  },
  {
    email: "liuzl0921@gmail.com",
    name: "ChaichaiMao",
    org: "",
    avatarKey: null,
    role: "viewer",
    category: "collab",
    caseSlugs: [],
    permissions: { caseEdit: false, imageReplace: false, skillUpload: false },
    status: "active",
  },
  {
    email: "zhang.tao@ninebot.com",
    name: "张涛",
    org: "AI 设计平台",
    avatarKey: "/avatars/zhangtao.png",
    role: "viewer",
    category: "collab",
    caseSlugs: [],
    permissions: { caseEdit: true, imageReplace: true, skillUpload: false },
    status: "active",
  },
  {
    email: "jiahao.zheng@ninebot.com",
    name: "郑家豪",
    org: "Ninebot ID",
    avatarKey: "/avatars/zhengjiahao.png",
    role: "viewer",
    category: "collab",
    caseSlugs: [],
    permissions: { caseEdit: true, imageReplace: true, skillUpload: false },
    status: "active",
  },
  {
    email: "xintao.wang@ninebot.com",
    name: "王新涛",
    org: "短交通事业部",
    avatarKey: "/avatars/wangxintao.png",
    role: "viewer",
    category: "collab",
    caseSlugs: [],
    permissions: { caseEdit: true, imageReplace: true, skillUpload: false },
    status: "active",
  },
  {
    email: "yujia.wang@ninebot.com",
    name: "王羽佳",
    org: "短交通事业部",
    avatarKey: "/avatars/wangyujia.png",
    role: "viewer",
    category: "collab",
    caseSlugs: [],
    permissions: { caseEdit: true, imageReplace: true, skillUpload: false },
    status: "active",
  },
];
