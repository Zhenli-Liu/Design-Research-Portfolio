import type { ResearchCase } from "@/lib/types";

export function CaseVisual({
  researchCase,
  large = false,
}: {
  researchCase: ResearchCase;
  large?: boolean;
}) {
  if (researchCase.coverKey) {
    return (
      <div className={`case-visual uploaded ${large ? "large" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={`${researchCase.title} 案例封面`}
          src={researchCase.coverKey}
        />
        {large ? <span className="visual-caption">团队上传案例视觉</span> : null}
      </div>
    );
  }

  return (
    <div
      className={`case-visual visual-${researchCase.visual} ${
        large ? "large" : ""
      }`}
      aria-label={`${researchCase.title} 案例视觉`}
    >
      {researchCase.visual === "aesthetic" ? (
        <>
          <div className="visual-book">
            Aesthetic
            <br />
            Audience Research
            <small>审美场景产品受众研究</small>
          </div>
          <div className="visual-report">
            DESIGN
            <br />
            SIGNAL
            <div className="visual-bars" />
          </div>
        </>
      ) : null}
      {researchCase.visual === "mix" ? (
        <div className="visual-data">
          <b>04</b>
          设计风格方向
          <br />
          11 个核心卖点
          <br />
          早期用户感知测试
        </div>
      ) : null}
      {researchCase.visual === "ai" ? (
        <div className="visual-grid" aria-hidden="true">
          {Array.from({ length: 20 }, (_, index) => (
            <span key={index} />
          ))}
        </div>
      ) : null}
      {researchCase.visual === "matrix" ? (
        <>
          <div className="matrix-title">
            USER
            <br />
            MATRIX
          </div>
          <div className="matrix-points" aria-hidden="true">
            {Array.from({ length: 24 }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        </>
      ) : null}
      {large ? <span className="visual-caption">服务案例视觉</span> : null}
    </div>
  );
}
