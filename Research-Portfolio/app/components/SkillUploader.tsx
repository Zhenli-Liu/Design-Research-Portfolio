"use client";

import { FormEvent, useState } from "react";
import type { ResearchSkill } from "@/lib/types";

export function SkillUploader({ skills }: { skills: ResearchSkill[] }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setBusy(true);
    setStatus("正在校验并上传…");
    try {
      const response = await fetch("/api/skills", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "上传失败。");
      setStatus("已保存并发布。");
      form.reset();
      window.setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "上传失败。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="skill-uploader" onSubmit={submit}>
      <div>
        <span className="eyebrow">成员后台 / Skill upload</span>
        <h3>上传或替换技能包</h3>
        <p>
          支持 .md 与 .zip；ZIP 会在服务端检查是否包含 SKILL.md。
          保存后立即出现在共享技能区。
        </p>
      </div>
      <label>
        更新对象
        <select name="targetSlug" defaultValue="">
          <option value="">新增技能</option>
          {skills.map((skill) => (
            <option key={skill.slug} value={skill.slug}>
              替换：{skill.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        技能名称
        <input name="name" placeholder="新增技能时必填" />
      </label>
      <label>
        用途摘要
        <input name="summary" placeholder="这个技能在什么时候使用？" />
      </label>
      <label>
        选择文件
        <input name="file" type="file" accept=".md,.zip" required />
      </label>
      <div className="upload-submit">
        <button disabled={busy} type="submit">
          {busy ? "上传中…" : "保存并发布"}
        </button>
        <span aria-live="polite">{status}</span>
      </div>
    </form>
  );
}
