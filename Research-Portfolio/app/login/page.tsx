import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/components/LoginForm";
import { getViewer, safeReturnPath } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "成员登录",
  description: "前瞻 Design Research 团队成员登录。",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const [query, viewer] = await Promise.all([searchParams, getViewer()]);
  const returnTo = safeReturnPath(query.returnTo);
  if (viewer.user) redirect(returnTo);

  return (
    <main className="login-page">
      <header className="login-nav">
        <Link className="brand" href="/">
          前瞻 Design Research
        </Link>
        <Link href="/">← 返回公开网站</Link>
      </header>
      <section className="login-layout">
        <div className="login-copy">
          <span className="eyebrow">Member access / 成员后台</span>
          <h1>
            让内容维护
            <br />
            回到研究团队手里。
          </h1>
          <p>
            使用白名单邮箱和团队临时密码登录。公开浏览不受影响；系统会依据
            Owner、Editor 与 Viewer 角色开放对应权限。
          </p>
        </div>
        <div className="login-panel">
          <div>
            <span className="eyebrow">Secure session</span>
            <h2>成员登录</h2>
            <p>登录状态将在 8 小时后自动失效。</p>
          </div>
          <LoginForm returnTo={returnTo} />
          <small>
            密码只在服务端以哈希校验，不会保存在浏览器或页面代码中。
          </small>
        </div>
      </section>
    </main>
  );
}
