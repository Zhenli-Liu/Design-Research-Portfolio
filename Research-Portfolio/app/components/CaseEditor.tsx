"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CaseUpdate, PairedItem, ResearchCase } from "@/lib/types";
import { CaseVisual } from "./CaseVisual";

type ListKey = "findings" | "roles" | "methods";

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

  function updateItem(
    key: ListKey,
    index: number,
    field: keyof PairedItem,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [key]: current[key].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  }

  function addItem(key: ListKey, label: string) {
    setForm((current) => ({
      ...current,
      [key]: [...current[key], { label, text: "" }],
    }));
  }

  function removeItem(key: ListKey, index: number) {
    setForm((current) => ({
      ...current,
      [key]: current[key].filter((_, i) => i !== index),
    }));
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

  function itemGrid(
    key: ListKey,
    gridClass: string,
    addLabel: string,
    defaultLabel: string,
  ) {
    return (
      <>
        <div className={gridClass}>
          {form[key].map((item, index) => (
            <div className="item-cell" key={`${key}-${index}`}>
              <input
                aria-label="标签"
                className="edit-inline"
                value={item.label}
                onChange={(event) =>
                  updateItem(key, index, "label", event.target.value)
                }
              />
              <textarea
                aria-label="内容"
                className="edit-inline"
                rows={3}
                value={item.text}
                onChange={(event) =>
                  updateItem(key, index, "text", event.target.value)
                }
              />
              <button
                className="item-remove"
                onClick={() => removeItem(key, index)}
                type="button"
              >
                删除
              </button>
            </div>
          ))}
        </div>
        <button
          className="item-add"
          onClick={() => addItem(key, defaultLabel)}
          type="button"
        >
          + {addLabel}
        </button>
      </>
    );
  }

  if (editing) {
    return (
      <div className="case-edit-shell">
        <div className="editor-toolbar">
          <span>
            <b>编辑模式 · 所见即所得</b>
            <small>直接在页面上修改，保存即发布；草稿自动留存于本机</small>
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
        <div className="edit-canvas">
          <header className="case-hero">
            <div>
              <span className="eyebrow">{researchCase.category}</span>
              <textarea
                aria-label="案例标题"
                className="edit-inline edit-title"
                rows={2}
                value={form.title}
                onChange={(event) => setText("title", event.target.value)}
              />
            </div>
            <label className="edit-field">
              首页摘要（同步显示在首页成果目录）
              <textarea
                className="edit-inline edit-lead"
                rows={4}
                value={form.homeSummary}
                onChange={(event) => setText("homeSummary", event.target.value)}
              />
            </label>
          </header>
          <CaseVisual large researchCase={researchCase} />
          <div className="image-tools">
            <span>替换案例主图（PNG / JPG / WebP / GIF，最大 4 MB）</span>
            <input
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setImage(event.target.files?.[0] ?? null)
              }
              type="file"
            />
            {image ? <span>将随保存上传：{image.name}</span> : null}
          </div>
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
                <textarea
                  aria-label="研究成果摘要"
                  className="edit-inline edit-body"
                  rows={5}
                  value={form.outcome}
                  onChange={(event) => setText("outcome", event.target.value)}
                />
                {itemGrid("findings", "finding-grid", "添加成果要点", "要点")}
              </section>
              <section className="case-section" id="roles">
                <h2>共创角色</h2>
                {itemGrid("roles", "role-grid", "添加角色", "角色")}
              </section>
              <section className="case-section" id="partners">
                <h2>协作方</h2>
                <textarea
                  aria-label="协作方"
                  className="edit-inline edit-body"
                  rows={2}
                  value={form.partners}
                  onChange={(event) => setText("partners", event.target.value)}
                />
              </section>
              <section className="case-section" id="approach">
                <h2>研究方法概览</h2>
                {itemGrid("methods", "methods-list", "添加方法", "方法")}
              </section>
            </div>
          </div>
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
          <span>成员权限已验证，可直接在本页维护案例内容。</span>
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
