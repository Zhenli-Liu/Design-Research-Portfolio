export function MarkdownPreview({ markdown }: { markdown: string }) {
  const lines = markdown.split(/\r?\n/);
  return (
    <article className="markdown-preview">
      {lines.map((line, index) => {
        if (!line.trim()) return <br key={index} />;
        if (line === "---") return <hr key={index} />;
        if (line.startsWith("# ")) return <h3 key={index}>{line.slice(2)}</h3>;
        if (line.startsWith("## ")) return <h4 key={index}>{line.slice(3)}</h4>;
        if (/^\d+\.\s/.test(line)) {
          return <p key={index} className="md-list">{line}</p>;
        }
        if (line.startsWith("- ")) {
          return <p key={index} className="md-list">• {line.slice(2)}</p>;
        }
        if (line.startsWith("> ")) {
          return <blockquote key={index}>{line.slice(2)}</blockquote>;
        }
        return <p key={index}>{line}</p>;
      })}
    </article>
  );
}
