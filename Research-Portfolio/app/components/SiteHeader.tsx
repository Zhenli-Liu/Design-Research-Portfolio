import Link from "next/link";
import type { MemberUser } from "@/lib/types";

type Props = {
  user: MemberUser | null;
  isEditor: boolean;
  returnTo?: string;
  /** admin 页由服务端传入的待处理申请数，用于头部角标 */
  pendingRequests?: number;
};

const roleNames = {
  owner: "Owner",
  editor: "Editor",
  viewer: "Viewer",
};

const categoryNames = {
  team: "研究团队成员",
  collab: "共创合作者",
};

export function SiteHeader({
  user,
  isEditor,
  returnTo = "/",
  pendingRequests = 0,
}: Props) {
  const isTeamAdmin = Boolean(
    user && user.category === "team" && user.permissions.caseEdit,
  );
  return (
    <header className="site-header">
      <Link className="brand" href="/#top">
        前瞻 Design Research
      </Link>
      <nav className="primary-nav" aria-label="主要导航">
        <Link href="/#about">About us</Link>
        <Link href="/#outcomes">成果展示</Link>
        <Link href="/#skills">共享技能</Link>
      </nav>
      {!user ? (
        <Link
          className="login-link"
          href={`/login?returnTo=${encodeURIComponent(returnTo)}`}
        >
          登录 ↗
        </Link>
      ) : (
        <span className="header-account">
          {isTeamAdmin ? (
            <Link className="admin-link" href="/admin">
              成员管理
              {pendingRequests > 0 ? `（${pendingRequests}）` : ""}
            </Link>
          ) : null}
          <details className="account-menu">
            <summary>{user.name} ↗</summary>
            <div className="account-popover">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              <span
                className={isEditor ? "permission-ok" : "permission-readonly"}
              >
                {roleNames[user.role]} · {categoryNames[user.category]} ·{" "}
                {isEditor
                  ? user.category === "team"
                    ? "可维护全站内容"
                    : "可编辑已授权案例"
                  : "只读权限"}
              </span>
              {isEditor ? (
                <Link href={`${returnTo.split("?")[0]}?edit=1`}>
                  进入编辑模式
                </Link>
              ) : null}
              {isTeamAdmin ? <Link href="/admin">成员与权限管理</Link> : null}
              <form action="/api/auth/logout" method="post">
                <input name="returnTo" type="hidden" value={returnTo} />
                <button className="account-logout" type="submit">
                  退出登录
                </button>
              </form>
            </div>
          </details>
        </span>
      )}
    </header>
  );
}
