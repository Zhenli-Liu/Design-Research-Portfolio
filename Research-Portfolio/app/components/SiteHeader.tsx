import Link from "next/link";
import type { MemberUser } from "@/lib/types";

type Props = {
  user: MemberUser | null;
  isEditor: boolean;
  returnTo?: string;
};

const roleNames = {
  owner: "Owner",
  editor: "Editor",
  viewer: "Viewer",
};

export function SiteHeader({ user, isEditor, returnTo = "/" }: Props) {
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
        <details className="account-menu">
          <summary>{user.name} ↗</summary>
          <div className="account-popover">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className={isEditor ? "permission-ok" : "permission-readonly"}>
              {roleNames[user.role]} ·{" "}
              {isEditor ? "可维护展示内容" : "只读权限"}
            </span>
            {isEditor ? (
              <Link href={`${returnTo.split("?")[0]}?edit=1`}>
                进入编辑模式
              </Link>
            ) : null}
            <form action="/api/auth/logout" method="post">
              <input name="returnTo" type="hidden" value={returnTo} />
              <button className="account-logout" type="submit">
                退出登录
              </button>
            </form>
          </div>
        </details>
      )}
    </header>
  );
}
