import Link from "next/link";
import type { ResearchCase } from "@/lib/types";

/**
 * 成果节选 — 瓦片网格。每案例一张 3:2 视觉瓦片（hover：边框加深、
 * 分类角标浮现、视觉元素微动，动效在 globals.css 的 .otile 规则里）。
 * 上传过封面（coverKey）的案例直接显示封面图。
 */

const tileClass: Record<ResearchCase["visual"], string> = {
  aesthetic: "tile-aesthetic",
  mix: "tile-mix",
  ai: "tile-ai",
  matrix: "tile-matrix",
};

function TileVisual({ visual }: { visual: ResearchCase["visual"] }) {
  if (visual === "aesthetic") {
    return (
      <>
        <div className="vbook">
          Aesthetic
          <br />
          Audience Research
          <small>审美场景产品受众研究</small>
          <div className="vbook-swatch" />
        </div>
        <div className="vreport">
          DESIGN
          <br />
          SIGNAL
          <div className="vreport-bars" />
        </div>
      </>
    );
  }
  if (visual === "mix") {
    return (
      <>
        <div className="vring" />
        <div className="vmix">MIX</div>
        <div className="vmix-copy">
          <b>04</b>
          设计风格方向
          <br />
          11 个核心卖点
          <br />
          早期用户感知测试
        </div>
      </>
    );
  }
  if (visual === "ai") {
    return (
      <>
        <div className="vai">AI</div>
        <div className="vai-grid" aria-hidden="true">
          {Array.from({ length: 20 }, (_, index) => (
            <span key={index} />
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="vmatrix">
        USER
        <br />
        MATRIX
      </div>
      <div className="vmatrix-dots" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
    </>
  );
}

export function OutcomeTiles({
  cases,
  editorMode,
}: {
  cases: ResearchCase[];
  editorMode: boolean;
}) {
  return (
    <div className="olist">
      {cases.map((researchCase, index) => (
        <Link
          className="otile"
          href={`/cases/${researchCase.slug}${editorMode ? "?edit=1" : ""}`}
          key={researchCase.slug}
        >
          <span className={`tile ${tileClass[researchCase.visual]}`}>
            {researchCase.coverKey ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={`${researchCase.title} 案例封面`}
                className="tile-cover"
                src={researchCase.coverKey}
              />
            ) : (
              <span className="tile-visual">
                <TileVisual visual={researchCase.visual} />
              </span>
            )}
            <span className="vcap">{researchCase.category}</span>
          </span>
          <span className="cap">
            <b>{String(index + 1).padStart(2, "0")} — </b>
            {researchCase.title}
          </span>
        </Link>
      ))}
    </div>
  );
}
