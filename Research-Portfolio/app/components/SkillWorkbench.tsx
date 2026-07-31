"use client";

import { useState } from "react";
import type { ResearchSkill } from "@/lib/types";
import { MarkdownPreview } from "./MarkdownPreview";

export function SkillWorkbench({ skills }: { skills: ResearchSkill[] }) {
  const [activeSlug, setActiveSlug] = useState(skills[0]?.slug ?? "");
  const [copied, setCopied] = useState(false);
  const active = skills.find((skill) => skill.slug === activeSlug) ?? skills[0];

  if (!active) return <p>技能库正在整理中。</p>;

  async function copyMarkdown() {
    await navigator.clipboard.writeText(active.markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="skills-workbench">
      <div className="skill-list" role="tablist" aria-label="设计研究技能">
        {skills.map((skill) => (
          <button
            aria-selected={skill.slug === active.slug}
            className={`skill-tab ${
              skill.slug === active.slug ? "active" : ""
            }`}
            key={skill.slug}
            onClick={() => setActiveSlug(skill.slug)}
            role="tab"
          >
            <span className="skill-code">{skill.code}</span>
            <span>
              <b>{skill.name}</b>
              <small>{skill.summary}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="skill-detail" role="tabpanel">
        <div className="skill-detail-head">
          <div>
            <span className="eyebrow">Skills / 技能 MD 取用工作台</span>
            <h3>{active.name}</h3>
            <p>{active.summary}</p>
          </div>
          <div className="skill-actions">
            <button onClick={copyMarkdown}>
              {copied ? "已复制" : "复制 Markdown"}
            </button>
            <a href={`/api/skills/${active.slug}/download`}>
              Skills 下载 ↓
            </a>
          </div>
        </div>
        <MarkdownPreview markdown={active.markdown} />
      </div>
    </div>
  );
}
