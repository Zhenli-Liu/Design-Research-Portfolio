import Link from "next/link";
import { SiteHeader } from "./components/SiteHeader";
import { HeroFocus } from "./components/HeroFocus";
import { CaseVisual } from "./components/CaseVisual";
import { SkillWorkbench } from "./components/SkillWorkbench";
import { SkillUploader } from "./components/SkillUploader";
import { getViewer } from "@/lib/auth";
import { listCases, listSkills } from "@/lib/data";
import { listCollaborators } from "@/lib/members";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const [{ user, isEditor }, cases, skills, collaborators, query] =
    await Promise.all([
      getViewer(),
      listCases(),
      listSkills(),
      listCollaborators(),
      searchParams,
    ]);
  const editorMode = isEditor && query.edit === "1";

  return (
    <main className="page-shell">
      <SiteHeader isEditor={isEditor} user={user} />
      <HeroFocus />

      <section className="team-section" id="about">
        <div className="about-head">
          <span className="eyebrow">About us / 研究团队</span>
          <h2>我们是设计研究员。</h2>
          <p className="team-positioning">
            我们像八爪鱼一样，把 User、ID、CMF、HMI、AI 团队和各事业部连在一起，
            <br />
            让<mark className="about-mark">数据</mark>出现在需要它的地方。
          </p>
        </div>
        <div className="team-grid">
          <article className="member-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="刘臻莉 Zhenli" className="member-photo" src="/avatars/zhenli.png" />
            <h3>
              刘臻莉 <span>Zhenli</span>
            </h3>
            <span className="member-role">研究设计与方法共创</span>
            <p>Curious about what makes innovation real.</p>
          </article>
          <article className="member-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="卢俊彦" className="member-photo" src="/avatars/junyan.png" />
            <h3>卢俊彦</h3>
            <span className="member-role">审美人群与选择关系</span>
            <p>Listening for the taste behind every choice.</p>
          </article>
        </div>
        <div className="consulting">
          <span className="eyebrow">设计研究咨询 / Our role</span>
          <p>
            我们不只交付报告，而是把
            <b> 问题定义、研究工具、用户数据与设计转译 </b>
            串成持续协作的能力网络.
          </p>
        </div>
        <div className="partners">
          <span className="eyebrow">共创合作者 / Co-creation partners</span>
          <ul className="partner-list">
            {collaborators.map((partner) => (
              <li key={partner.name}>
                {partner.avatarKey ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt={partner.name} src={partner.avatarKey} />
                ) : (
                  <span aria-hidden="true" className="partner-fallback">
                    {partner.name.slice(0, 1)}
                  </span>
                )}
                <span className="partner-name">{partner.name}</span>
                <span className="partner-org">{partner.org}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="outcomes-section" id="outcomes">
        <div className="section-head">
          <h2>成果节选 / Outcomes</h2>
          <Link href="/#skills">查看共享技能 →</Link>
        </div>
        <div className="project-list">
          {cases.map((researchCase) => (
            <article className="project-card" key={researchCase.slug}>
              <div className="project-copy">
                <span className="eyebrow">{researchCase.category}</span>
                <h3>{researchCase.title}</h3>
                <p>{researchCase.homeSummary}</p>
                <Link
                  className="case-link"
                  href={`/cases/${researchCase.slug}${
                    editorMode ? "?edit=1" : ""
                  }`}
                >
                  {editorMode ? "编辑案例" : "阅读案例"}　→
                </Link>
              </div>
              <CaseVisual researchCase={researchCase} />
            </article>
          ))}
        </div>
      </section>

      <section className="skills-section" id="skills">
        <div className="skills-intro">
          <h2>设计研究技能陈列架</h2>
          <p>
            不把方法锁在报告里。研究员可在项目中直接预览、复制和下载技能
            MD；团队成员也能持续补充适用条件与新证据。
          </p>
        </div>
        <SkillWorkbench skills={skills} />
        {editorMode ? <SkillUploader skills={skills} /> : null}
      </section>

      <footer className="site-footer">
        <span>前瞻设计部·研究</span>
        <span>Design research as a shared capability.</span>
      </footer>
    </main>
  );
}
