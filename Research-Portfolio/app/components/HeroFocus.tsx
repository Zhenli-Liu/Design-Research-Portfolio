"use client";

import { useState } from "react";

const notes = {
  audience: {
    text: "找到真正会在意并愿意尝试的人，弄清他们喜欢什么、为什么喜欢、卡在哪里。判断不靠感觉，靠一手用户数据。",
  },
  direction: {
    text: "把模糊的审美、概念或需求，变成可以一起判断、可以行动的设计方向——下一步做什么、验证什么，清清楚楚。",
  },
};

type FocusKey = keyof typeof notes;

export function HeroFocus() {
  const [focus, setFocus] = useState<FocusKey | null>(null);

  return (
    <section className="hero" id="top">
      <h1>
        设计要做决定的时候，
        <br />
        我们把数据带到场。
      </h1>
      <div
        className={focus ? "hero-statement is-focused" : "hero-statement"}
        onMouseLeave={() => setFocus(null)}
      >
        <p>
          <button
            className={focus === "audience" ? "focus is-active" : "focus"}
            onFocus={() => setFocus("audience")}
            onMouseEnter={() => setFocus("audience")}
            type="button"
          >
            谁会喜欢、为什么喜欢
          </button>
          、
        </p>
        <p>
          <button
            className={focus === "direction" ? "focus is-active" : "focus"}
            onFocus={() => setFocus("direction")}
            onMouseEnter={() => setFocus("direction")}
            type="button"
          >
            下一步方向建议
          </button>
          。
        </p>
        {focus ? (
          <aside className="hero-card" aria-live="polite">
            <p>{notes[focus].text}</p>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
