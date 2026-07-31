"use client";

import { useState } from "react";

const notes = {
  audience: {
    title: "谁会被吸引",
    text: "明确真正会在意并愿意尝试的人，理解他们的动机、情境与障碍，为后续方向提供基点。",
  },
  direction: {
    title: "什么方向值得继续",
    text: "把模糊的审美、概念或需求，转化成可被验证和共同判断的设计方向。",
  },
};

export function HeroFocus() {
  const [active, setActive] = useState<keyof typeof notes>("audience");
  const note = notes[active];

  return (
    <section className="hero" id="top">
      <h1>
        让研究从真正的
        <br />
        问题开始。
      </h1>
      <div className="hero-statement">
        <p>我们一起看清</p>
        <p>
          <button
            className="focus"
            onFocus={() => setActive("audience")}
            onMouseEnter={() => setActive("audience")}
          >
            谁会被吸引
          </button>
          、
        </p>
        <p className="quiet">
          <button
            className="focus quiet"
            onFocus={() => setActive("direction")}
            onMouseEnter={() => setActive("direction")}
          >
            什么方向值得继续
          </button>
          、
        </p>
        <p className="quiet">以及下一步需要什么证据。</p>
      </div>
      <div className="connector" aria-hidden="true" />
      <aside className="focus-note" aria-live="polite">
        <div className="kicker">当前关注</div>
        <h2>{note.title}</h2>
        <p>{note.text}</p>
      </aside>
    </section>
  );
}
