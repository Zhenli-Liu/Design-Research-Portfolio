"use client";

import { FormEvent, useState } from "react";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          returnTo,
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        returnTo?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || "登录失败。");
      }
      window.location.assign(result.returnTo || returnTo);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "登录失败。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="member-login-form" onSubmit={submit}>
      <label>
        登录邮箱
        <input
          autoComplete="username"
          inputMode="email"
          name="email"
          placeholder="name@ninebot.com"
          required
          type="email"
        />
      </label>
      <label>
        团队密码
        <input
          autoComplete="current-password"
          name="password"
          placeholder="输入团队临时密码"
          required
          type="password"
        />
      </label>
      <button disabled={busy} type="submit">
        {busy ? "正在验证…" : "登录并继续 →"}
      </button>
      <p className="login-error" aria-live="polite">
        {error}
      </p>
    </form>
  );
}
