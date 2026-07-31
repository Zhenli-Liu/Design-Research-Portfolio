import Link from "next/link";
import { SiteHeader } from "./components/SiteHeader";
import { HeroFocus } from "./components/HeroFocus";
import { CaseVisual } from "./components/CaseVisual";
import { SkillWorkbench } from "./components/SkillWorkbench";
import { SkillUploader } from "./components/SkillUploader";
import { getViewer } from "@/lib/auth";
import { listCases, listSkills } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const [{ user, isEditor }, cases, skills, query] = await Promise.all([
    getViewer(),
    listCases(),
    listSkills(),
    searchParams,
  ]);
  const editorMode = isEditor && query.edit === "1";

  return (
    <main className="page-shell">
      <SiteHeader isEditor={isEditor} user={user} />
      <HeroFocus />

      <section className="team-section" id="about">
        <div className="section-head team-head">
          <div>
            <span className="eyebrow">About us / 研究团队</span>
            <h2>两个研究员，连接每一个关键判断。</h2>
          </div>
          <p className="team-positioning">
            我们提供设计研究咨询服务。团队目标是发挥
            <b> “八爪鱼-🐙“ 式连接特性</b>
            ，以设计研究技能串联设计中心各职能与事业部，让用户/设计“情报”在恰当的时刻进入协作与决策。
          </p>
        </div>
        <div className="team-grid">
          <article className="member-card">
            <div
              aria-label="刘臻莉 Zhenli"
              className="member-photo photo-zhenli"
              role="img"
            />
            <div>
              <h3>
                刘臻莉 <span>Zhenli</span>
              </h3>
              <p>研究设计与证据审阅</p>
            </div>
            <span aria-hidden="true">→</span>
          </article>
          <article className="member-card">
            <div
              aria-label="卢俊彦"
              className="member-photo photo-lu"
              role="img"
            />
            <div>
              <h3>卢俊彦</h3>
              <p>审美人群与选择关系</p>
            </div>
            <span aria-hidden="true">→</span>
          </article>
        </div>
        <div className="consulting">
          <span className="eyebrow">研究咨询 / Our role</span>
          <p>
            我们不只交付报告，而是把
            <b> 问题定义、研究技能、用户证据与设计转译 </b>
            串成持续协作的能力网络：连接 ID、CMF、AI 团队和各事业部。
          </p>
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
          <h2>
            设计研究技能库，
            <br />
            让经验成为可取用的工作台。
          </h2>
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
