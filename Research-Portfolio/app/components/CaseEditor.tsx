"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CaseUpdate, PairedItem, ResearchCase } from "@/lib/types";
import { CaseVisual } from "./CaseVisual";

function linesToItems(value: string): PairedItem[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separator = line.indexOf("|");
      return separator < 0
        ? { label: "要点", text: line }
        : {
            label: line.slice(0, separator).trim(),
            text: line.slice(separator + 1).trim(),
          };
    });
}

function itemsToLines(items: PairedItem[]) {
  return items.map((item) => `${item.label} | ${item.text}`).join("\n");
}

function editableFields(item: ResearchCase): CaseUpdate {
  return {
    title: item.title,
    homeSummary: item.homeSummary,
    outcome: item.outcome,
    findings: item.findings,
    roles: item.roles,
    partners: item.partners,
    methods: item.methods,
  };
}

export function CaseEditor({
  researchCase,
  canEdit,
  initialEditing,
}: {
  researchCase: ResearchCase;
  canEdit: boolean;
  initialEditing: boolean;
}) {
  const router = useRouter();
  const draftKey = `design-research-draft:${researchCase.slug}`;
  const [editing, setEditing] = useState(canEdit && initialEditing);
  const [form, setForm] = useState<CaseUpdate>(() =>
    editableFields(researchCase),
  );
  const [image, setImage] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const serialized = useMemo(() => JSON.stringify(form), [form]);

  useEffect(() => {
    if (editing) window.localStorage.setItem(draftKey, serialized);
  }, [draftKey, editing, serialized]);

  function restoreDraft() {
    const saved = window.localStorage.getItem(draftKey);
    if (!saved) {
      setStatus("当前浏览器没有可恢复的草稿。");
      return;
    }
    try {
      setForm(JSON.parse(saved) as CaseUpdate);
      setStatus("已恢复本机未保存草稿。");
    } catch {
      window.localStorage.removeItem(draftKey);
      setStatus("本机草稿已损坏，已清除。");
    }
  }

  function setText(key: keyof CaseUpdate, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setBusy(true);
    setStatus("正在保存并发布…");
    try {
      const response = await fetch(`/api/cases/${researchCase.slug}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "保存失败。");

      if (image) {
        const imageData = new FormData();
        imageData.set("image", image);
        const imageResponse = await fetch(
          `/api/cases/${researchCase.slug}/image`,
          { method: "POST", body: imageData },
        );
        const imageResult = (await imageResponse.json()) as { error?: string };
        if (!imageResponse.ok) {
          throw new Error(imageResult.error || "文字已保存，但图片上传失败。");
        }
      }

      window.localStorage.removeItem(draftKey);
      setStatus("已发布，首页成果目录将自动同步。");
      setImage(null);
      setEditing(false);
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "保存失败。");
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <div className="case-edit-shell">
        <div className="editor-toolbar">
          <span>
            <b>编辑模式</b>
            保存即发布 · 草稿仅在当前浏览器意外恢复
          </span>
          <div>
            <button
              className="button-secondary"
              onClick={restoreDraft}
              type="button"
            >
              恢复本机草稿
            </button>
            <button
              className="button-secondary"
              onClick={() => setEditing(false)}
              type="button"
            >
              退出编辑
            </button>
            <button disabled={busy} onClick={save} type="button">
              {busy ? "保存中…" : "保存并发布"}
            </button>
          </div>
        </div>
        <div className="edit-grid">
          <label>
            案例标题
            <input
              value={form.title}
              onChange={(event) => setText("title", event.target.value)}
            />
          </label>
          <label>
            首页摘要
            <textarea
              rows={3}
              value={form.homeSummary}
              onChange={(event) => setText("homeSummary", event.target.value)}
            />
          </label>
          <label>
            研究成果摘要
            <textarea
              rows={7}
              value={form.outcome}
              onChange={(event) => setText("outcome", event.target.value)}
            />
          </label>
          <label>
            成果要点（每行：标签 | 内容）
            <textarea
              rows={6}
              value={itemsToLines(form.findings)}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  findings: linesToItems(event.target.value),
                }))
              }
            />
          </label>
          <label>
            共创角色（每行：角色 | 责任）
            <textarea
              rows={7}
              value={itemsToLines(form.roles)}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  roles: linesToItems(event.target.value),
                }))
              }
            />
          </label>
          <label>
            协作方
            <textarea
              rows={3}
              value={form.partners}
              onChange={(event) => setText("partners", event.target.value)}
            />
          </label>
          <label>
            研究方法（每行：方法 | 说明）
            <textarea
              rows={8}
              value={itemsToLines(form.methods)}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  methods: linesToItems(event.target.value),
                }))
              }
            />
          </label>
          <label className="image-field">
            替换案例主图
            <input
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setImage(event.target.files?.[0] ?? null)
              }
              type="file"
            />
            <small>PNG / JPG / WebP / GIF，最大 4 MB</small>
          </label>
        </div>
        <p className="editor-status" aria-live="polite">
          {status}
        </p>
      </div>
    );
  }

  return (
    <>
      {canEdit ? (
        <div className="case-owner-bar">
          <span>成员权限已验证，可直接维护本案例。</span>
          <button onClick={() => setEditing(true)}>进入编辑模式</button>
        </div>
      ) : null}
      <header className="case-hero">
        <div>
          <span className="eyebrow">{researchCase.category}</span>
          <h1>{researchCase.title}</h1>
        </div>
        <p>{researchCase.homeSummary}</p>
      </header>
      <CaseVisual large researchCase={researchCase} />
      <div className="case-body">
        <aside className="case-index">
          <a href="#summary">01 研究成果摘要</a>
          <a href="#roles">02 共创角色</a>
          <a href="#partners">03 协作方</a>
          <a href="#approach">04 研究方法概览</a>
        </aside>
        <div className="case-sections">
          <section className="case-section" id="summary">
            <h2>研究成果摘要</h2>
            <p className="section-lead">{researchCase.outcome}</p>
            <div className="finding-grid">
              {researchCase.findings.map((finding) => (
                <div className="finding" key={`${finding.label}-${finding.text}`}>
                  <b>{finding.label}</b>
                  <p>{finding.text}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="case-section" id="roles">
            <h2>共创角色</h2>
            <div className="role-grid">
              {researchCase.roles.map((role) => (
                <div className="role" key={`${role.label}-${role.text}`}>
                  <small>{role.label}</small>
                  <b>{role.text}</b>
                </div>
              ))}
            </div>
          </section>
          <section className="case-section" id="partners">
            <h2>协作方</h2>
            <p className="section-lead">{researchCase.partners}</p>
          </section>
          <section className="case-section" id="approach">
            <h2>研究方法概览</h2>
            <div className="methods-list">
              {researchCase.methods.map((method) => (
                <div
                  className="method-item"
                  key={`${method.label}-${method.text}`}
                >
                  <b>{method.label}</b>
                  <p>{method.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
