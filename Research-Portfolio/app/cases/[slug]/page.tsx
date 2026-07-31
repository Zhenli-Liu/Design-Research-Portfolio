import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { CaseEditor } from "@/app/components/CaseEditor";
import { getViewer } from "@/lib/auth";
import { getCase } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function CasePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [researchCase, viewer] = await Promise.all([getCase(slug), getViewer()]);
  if (!researchCase) notFound();
  const returnTo = `/cases/${slug}`;

  return (
    <main className="case-page-shell">
      <SiteHeader
        isEditor={viewer.isEditor}
        returnTo={returnTo}
        user={viewer.user}
      />
      <Link className="back-link" href="/#outcomes">
        ← 返回成果展示
      </Link>
      <CaseEditor
        canEdit={viewer.isEditor}
        initialEditing={query.edit === "1"}
        researchCase={researchCase}
      />
      <footer className="site-footer">
        <span>前瞻设计部·研究</span>
        <Link href="/#skills">取用共享技能 →</Link>
      </footer>
    </main>
  );
}
