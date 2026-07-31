import type { CaseUpdate, PairedItem } from "./types";

const maxText = 6000;

function cleanText(value: unknown, field: string, max = maxText) {
  if (typeof value !== "string") {
    throw new Error(`${field} 必须是文字。`);
  }
  const text = value.trim();
  if (!text) throw new Error(`${field} 不能为空。`);
  if (text.length > max) throw new Error(`${field} 超过长度限制。`);
  return text;
}

function cleanItems(value: unknown, field: string): PairedItem[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 12) {
    throw new Error(`${field} 需包含 1–12 项。`);
  }
  return value.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error(`${field} 第 ${index + 1} 项格式不正确。`);
    }
    const pair = item as Record<string, unknown>;
    return {
      label: cleanText(pair.label, `${field}标签`, 80),
      text: cleanText(pair.text, `${field}内容`, 600),
    };
  });
}

export function validateCaseUpdate(value: unknown): CaseUpdate {
  if (!value || typeof value !== "object") {
    throw new Error("提交内容格式不正确。");
  }
  const payload = value as Record<string, unknown>;
  return {
    title: cleanText(payload.title, "标题", 160),
    homeSummary: cleanText(payload.homeSummary, "首页摘要", 500),
    outcome: cleanText(payload.outcome, "研究成果摘要"),
    findings: cleanItems(payload.findings, "成果要点"),
    roles: cleanItems(payload.roles, "共创角色"),
    partners: cleanText(payload.partners, "协作方", 1000),
    methods: cleanItems(payload.methods, "研究方法"),
  };
}

export function slugify(value: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || `skill-${Date.now()}`;
}
