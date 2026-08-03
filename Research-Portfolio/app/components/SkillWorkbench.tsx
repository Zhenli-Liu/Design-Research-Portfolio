"use client";

import { useEffect, useRef, useState } from "react";
import type { ResearchSkill } from "@/lib/types";
import { MarkdownPreview } from "./MarkdownPreview";

/**
 * 技能陈列架：一排细线框卡片（编号 + 名称 + 单线图形），
 * 点卡在网格下方展开全宽详情抽屉（同时仅一个）。
 * 深内容（描述 / 操作 / markdown 预览）全部收进抽屉。
 */

/** 单线几何图标，按技能在数组中的顺序取用；新技能没有专属图标时回退 DefaultGlyph（虚线圆）。
 *  为新技能补图标：在 glyphs 数组末尾追加一个 <svg> —— 统一 88×88、stroke 1.25、无填充。 */
const glyphProps = {
  width: 88,
  height: 88,
  viewBox: "0 0 88 88",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  "aria-hidden": true as const,
};

const glyphs = [
  // SK-001 问卷定量数据分析：散点两簇 + 包围圈
  <svg key="g1" {...glyphProps}>
    <circle cx="30" cy="34" r="2.5" />
    <circle cx="38" cy="28" r="2.5" />
    <circle cx="36" cy="40" r="2.5" />
    <circle cx="27" cy="44" r="2.5" />
    <ellipse cx="33" cy="36" rx="16" ry="14" />
    <circle cx="58" cy="56" r="2.5" />
    <circle cx="64" cy="62" r="2.5" />
    <circle cx="56" cy="66" r="2.5" />
    <ellipse cx="59" cy="61" rx="13" ry="11" />
  </svg>,
  // SK-002 分段嵌入式研究：一条水平线嵌三个方块
  <svg key="g2" {...glyphProps}>
    <line x1="8" y1="44" x2="80" y2="44" />
    <rect x="18" y="38" width="12" height="12" />
    <rect x="38" y="38" width="12" height="12" />
    <rect x="58" y="38" width="12" height="12" />
  </svg>,
  // SK-003 研究到设计的转译：圆经三角折射为方
  <svg key="g3" {...glyphProps}>
    <circle cx="22" cy="44" r="10" />
    <path d="M38 30 L54 44 L38 58 Z" />
    <rect x="58" y="34" width="20" height="20" />
  </svg>,
  // SK-004 AI 协作研究流程：交叠圆环 + 中心一点
  <svg key="g4" {...glyphProps}>
    <circle cx="36" cy="44" r="16" />
    <circle cx="52" cy="44" r="16" />
    <circle cx="44" cy="44" r="1.75" fill="currentColor" />
  </svg>,
];

const DefaultGlyph = (
  <svg {...glyphProps}>
    <circle cx="44" cy="44" r="16" strokeDasharray="3 5" />
  </svg>
);

export function SkillWorkbench({ skills }: { skills: ResearchSkill[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [mdExpanded, setMdExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const drawerTitleRef = useRef<HTMLHeadingElement>(null);
  const active = skills.find((skill) => skill.slug === openSlug) ?? null;

  useEffect(() => {
    if (active) drawerTitleRef.current?.focus();
  }, [active]);

  if (skills.length === 0) return <p>技能库正在整理中。</p>;

  function toggle(slug: string) {
    setMdExpanded(false);
    setCopied(false);
    setOpenSlug((current) => (current === slug ? null : slug));
  }

  async function copyMarkdown() {
    if (!active) return;
    await navigator.clipboard.writeText(active.markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="skills-shelf">
      <div className="skill-card-grid">
        {skills.map((skill, index) => {
          const isOpen = skill.slug === openSlug;
          return (
            <button
              aria-controls="skill-drawer"
              aria-expanded={isOpen}
              className={`skill-card ${isOpen ? "open" : ""}`}
              key={skill.slug}
              onClick={() => toggle(skill.slug)}
              type="button"
            >
              <span className="skill-card-label">
                <span className="skill-card-code">{skill.code}</span>
                <span className="skill-card-name">{skill.name}</span>
              </span>
              <span className="skill-card-glyph">
                {glyphs[index] ?? DefaultGlyph}
              </span>
            </button>
          );
        })}
      </div>
      {active ? (
        <div className="skill-drawer" id="skill-drawer">
          <div className="skill-detail-head">
            <div>
              <span className="skill-card-code">{active.code}</span>
              <h3 ref={drawerTitleRef} tabIndex={-1}>
                {active.name}
              </h3>
              <p>{active.summary}</p>
            </div>
            <div className="skill-actions">
              <button onClick={copyMarkdown} type="button">
                {copied ? "已复制" : "复制 MD"}
              </button>
              <a href={`/api/skills/${active.slug}/download`}>Skills 下载 ↓</a>
              <button
                aria-label="收起"
                className="skill-drawer-close"
                onClick={() => setOpenSlug(null)}
                type="button"
              >
                ✕
              </button>
            </div>
          </div>
          <div
            className={`skill-md ${mdExpanded ? "expanded" : "collapsed"}`}
          >
            <MarkdownPreview markdown={active.markdown} />
            {mdExpanded ? null : (
              <>
                <div aria-hidden="true" className="skill-md-fade" />
                <button
                  className="skill-md-more"
                  onClick={() => setMdExpanded(true)}
                  type="button"
                >
                  展开全文 ↓
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
