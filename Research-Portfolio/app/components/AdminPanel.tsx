"use client";

import { useState } from "react";
import type { AccessRequest, MemberCategory, MemberUser } from "@/lib/types";

type CaseRef = { slug: string; title: string; no: string };

type Props = {
  cases: CaseRef[];
  currentEmail: string;
  initialMembers: MemberUser[];
  initialRequests: AccessRequest[];
};

const categoryNames: Record<MemberCategory, string> = {
  team: "研究团队成员",
  collab: "共创合作者",
};

async function api(url: string, method: string, body: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error ?? "操作失败，请稍后重试。");
  return payload;
}

export function AdminPanel({
  cases,
  currentEmail,
  initialMembers,
  initialRequests,
}: Props) {
  const [members, setMembers] = useState(initialMembers);
  const [requests, setRequests] = useState(initialRequests);
  const [newEmail, setNewEmail] = useState("");
  const [newCategory, setNewCategory] = useState<MemberCategory>("team");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const teamMembers = members.filter((member) => member.category === "team");
  const collaborators = members.filter(
    (member) => member.category === "collab",
  );

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "操作失败。");
    } finally {
      setBusy(false);
    }
  }

  function resolveRequest(request: AccessRequest, approveAs: MemberCategory | null) {
    return run(async () => {
      await api("/api/admin/requests", "PATCH", { id: request.id, approveAs });
      setRequests((current) => current.filter((item) => item.id !== request.id));
      if (approveAs) {
        setMembers((current) => [
          ...current,
          {
            email: request.email,
            name: request.name ?? request.email,
            role: approveAs === "team" ? "editor" : "viewer",
            category: approveAs,
            caseSlugs: [],
            permissions: {
              caseEdit: true,
              imageReplace: true,
              skillUpload: approveAs === "team",
            },
            status: "active",
          },
        ]);
      }
    });
  }

  function removeMember(email: string) {
    return run(async () => {
      await api("/api/admin/members", "DELETE", { email });
      setMembers((current) => current.filter((member) => member.email !== email));
    });
  }

  function toggleCase(member: MemberUser, slug: string) {
    const caseSlugs = member.caseSlugs.includes(slug)
      ? member.caseSlugs.filter((item) => item !== slug)
      : [...member.caseSlugs, slug];
    return run(async () => {
      await api("/api/admin/members", "PATCH", { email: member.email, caseSlugs });
      setMembers((current) =>
        current.map((item) =>
          item.email === member.email ? { ...item, caseSlugs } : item,
        ),
      );
    });
  }

  function addMember() {
    const email = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("请输入有效的邮箱地址");
      return;
    }
    if (members.some((member) => member.email === email)) {
      setError("该邮箱已在白名单中");
      return;
    }
    void run(async () => {
      await api("/api/admin/members", "POST", { email, category: newCategory });
      setMembers((current) => [
        ...current,
        {
          email,
          name: email,
          role: newCategory === "team" ? "editor" : "viewer",
          category: newCategory,
          caseSlugs: [],
          permissions: {
            caseEdit: true,
            imageReplace: true,
            skillUpload: newCategory === "team",
          },
          status: "active",
        },
      ]);
      setNewEmail("");
    });
  }

  return (
    <div className="admin-panel">
      <section className="admin-card admin-requests">
        <div className="admin-card-head">
          <b>
            新用户申请 <span className="count-blue">· {requests.length} 条待处理</span>
          </b>
          <span className="admin-hint">批准时选择成员类型；共创合作者批准后再授权案例</span>
        </div>
        {requests.map((request) => (
          <div className="admin-row" key={request.id}>
            <span className="admin-identity">
              <span>{request.email}</span>
              <small>
                申请于 {request.createdAt.slice(0, 10)} · 来源：
                {request.source === "login" ? "登录页" : request.source}
                {request.note ? ` · ${request.note}` : ""}
              </small>
            </span>
            <span className="admin-actions">
              <button
                className="btn-solid"
                disabled={busy}
                onClick={() => resolveRequest(request, "team")}
                type="button"
              >
                批准为研究团队成员
              </button>
              <button
                className="btn-outline"
                disabled={busy}
                onClick={() => resolveRequest(request, "collab")}
                type="button"
              >
                批准为共创合作者
              </button>
              <button
                className="btn-quiet btn-danger-hover"
                disabled={busy}
                onClick={() => resolveRequest(request, null)}
                type="button"
              >
                拒绝
              </button>
            </span>
          </div>
        ))}
        {requests.length === 0 ? (
          <p className="admin-empty">暂无待处理申请。</p>
        ) : null}
      </section>

      <section className="admin-card">
        <div className="admin-card-head">
          <b>
            研究团队成员 <span className="count-muted">· {teamMembers.length} 人</span>
          </b>
          <span className="admin-hint">可进入所有页面的编辑模式</span>
        </div>
        {teamMembers.map((member) => (
          <div className="admin-row" key={member.email}>
            <span className="admin-identity">
              <span>{member.email}</span>
              <small>
                {member.name !== member.email ? `${member.name} · ` : ""}
                {categoryNames.team}
              </small>
            </span>
            <span className="admin-actions">
              <small className="grant-note">全站编辑权限</small>
              <button
                className="btn-quiet btn-danger-hover"
                disabled={busy || member.email === currentEmail}
                onClick={() => removeMember(member.email)}
                title={member.email === currentEmail ? "不能移除当前登录的账号" : undefined}
                type="button"
              >
                移除
              </button>
            </span>
          </div>
        ))}
      </section>

      <section className="admin-card">
        <div className="admin-card-head">
          <b>
            共创合作者 <span className="count-muted">· {collaborators.length} 人</span>
          </b>
          <span className="admin-hint">点击案例编号切换授权，仅可编辑高亮案例</span>
        </div>
        {collaborators.map((member) => (
          <div className="admin-row" key={member.email}>
            <span className="admin-identity">
              <span>{member.email}</span>
              <small>
                {member.name !== member.email ? `${member.name} · ` : ""}
                {categoryNames.collab}
              </small>
            </span>
            <span className="admin-actions">
              <span className="case-chip-row">
                {cases.map((caseRef) => (
                  <button
                    className={
                      member.caseSlugs.includes(caseRef.slug)
                        ? "case-chip case-chip-on"
                        : "case-chip"
                    }
                    disabled={busy}
                    key={caseRef.slug}
                    onClick={() => toggleCase(member, caseRef.slug)}
                    title={caseRef.title}
                    type="button"
                  >
                    {caseRef.no}
                  </button>
                ))}
              </span>
              <button
                className="btn-quiet btn-danger-hover"
                disabled={busy}
                onClick={() => removeMember(member.email)}
                type="button"
              >
                移除
              </button>
            </span>
          </div>
        ))}
        {collaborators.length === 0 ? (
          <p className="admin-empty">暂无共创合作者。</p>
        ) : null}
      </section>

      <section className="admin-add">
        <b>直接添加白名单邮箱</b>
        <div className="admin-add-row">
          <input
            onChange={(event) => {
              setNewEmail(event.target.value);
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") addMember();
            }}
            placeholder="name@company.com"
            type="email"
            value={newEmail}
          />
          <button
            className={newCategory === "team" ? "role-pick role-pick-on" : "role-pick"}
            onClick={() => setNewCategory("team")}
            type="button"
          >
            研究团队成员
          </button>
          <button
            className={newCategory === "collab" ? "role-pick role-pick-on" : "role-pick"}
            onClick={() => setNewCategory("collab")}
            type="button"
          >
            共创合作者
          </button>
          <button className="btn-solid" disabled={busy} onClick={addMember} type="button">
            + 添加
          </button>
        </div>
        {error ? <p className="admin-error">{error}</p> : null}
      </section>
    </div>
  );
}
