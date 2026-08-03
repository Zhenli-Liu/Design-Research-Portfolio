import { redirect } from "next/navigation";
import { SiteHeader } from "../components/SiteHeader";
import { AdminPanel } from "../components/AdminPanel";
import { getViewer } from "@/lib/auth";
import { listAccessRequests, listMembers } from "@/lib/members";
import { listCases } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user, isEditor } = await getViewer();
  if (!user) redirect("/login?returnTo=%2Fadmin");
  if (user.category !== "team" || !user.permissions.caseEdit) redirect("/");

  const [members, requests, cases] = await Promise.all([
    listMembers(),
    listAccessRequests(),
    listCases(),
  ]);

  return (
    <main className="page-shell">
      <SiteHeader isEditor={isEditor} user={user} returnTo="/admin" />
      <header className="admin-head">
        <div>
          <span className="eyebrow">Admin / 成员与权限管理</span>
          <h1>成员管理</h1>
        </div>
        <p>
          仅白名单邮箱可登录。<b>研究团队成员</b>可编辑全站所有页面；
          <b>共创合作者</b>仅能编辑由研究团队授权的案例模块。
        </p>
      </header>
      <AdminPanel
        cases={cases.map(({ slug, title, sortOrder }) => ({
          slug,
          title,
          no: String(sortOrder + 1).padStart(2, "0"),
        }))}
        currentEmail={user.email}
        initialMembers={members}
        initialRequests={requests}
      />
      <footer className="site-footer">
        <span>前瞻设计部·研究</span>
        <span>Admin · 白名单与案例授权</span>
      </footer>
    </main>
  );
}
