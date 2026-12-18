export function ProductDescription({ text }: { text: string }) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return null;

  return (
    <section id="description" className="scroll-mt-40" aria-labelledby="h-desc">
      <h2 id="h-desc" className="mb-4 text-3xl font-bold">
        Description
      </h2>
      <div className="max-w-prose space-y-4 leading-relaxed text-muted">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
