/** Readable rendering of a Notion "Notes / Insights" text, already split by
 * language. Nothing is hidden or truncated: the text is only structured.
 *  - Paragraphs are separated by blank lines.
 *  - A short line with no final punctuation that is followed by text starts a
 *    section and becomes its heading, with or without a blank line before it.
 *  - Lines starting with "• " or "- " become a bullet list.
 * Plain single-line paragraphs render exactly as text, so notes written
 * without this structure look the same as before. */

const HEADING_MAX_LENGTH = 80;
const BULLET = /^\s*[•-]\s+/;

function isHeading(line: string): boolean {
  const t = line.trim();
  return t.length > 0 && t.length <= HEADING_MAX_LENGTH && !/[.:;,!?]$/.test(t) && !BULLET.test(t);
}

function Lines({ lines }: { lines: string[] }) {
  const blocks: { bullets: boolean; items: string[] }[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const bullets = BULLET.test(line);
    const last = blocks[blocks.length - 1];
    if (last && last.bullets === bullets) last.items.push(bullets ? line.replace(BULLET, '') : line);
    else blocks.push({ bullets, items: [bullets ? line.replace(BULLET, '') : line] });
  }
  return (
    <>
      {blocks.map((block, i) =>
        block.bullets ? (
          <ul key={i} className="list-disc pl-4 space-y-0.5">
            {block.items.map((item, j) => <li key={j}>{item}</li>)}
          </ul>
        ) : (
          <p key={i} className="whitespace-pre-line">{block.items.join('\n')}</p>
        )
      )}
    </>
  );
}

/** Splits a paragraph before every heading line that is followed by text, so
 * sections written with single line breaks (as Notion stores them) still get
 * their own heading. */
function splitSections(paragraph: string): string[][] {
  const lines = paragraph.split('\n');
  const sections: string[][] = [];
  lines.forEach((line, i) => {
    const startsSection = isHeading(line) && i + 1 < lines.length && lines[i + 1].trim() !== '';
    if (startsSection || sections.length === 0) sections.push([line]);
    else sections[sections.length - 1].push(line);
  });
  return sections;
}

export function ProjectNotes({ text }: { text: string }) {
  if (!text) return null;
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/^\n+|\n+$/g, ''))
    .filter((p) => p.trim())
    .flatMap((p) => splitSections(p).map((lines) => lines.join('\n')));
  return (
    <div className="space-y-2.5 text-[11px]">
      {paragraphs.map((paragraph, i) => {
        const lines = paragraph.split('\n');
        if (lines.length > 1 && isHeading(lines[0])) {
          return (
            <section key={i} className="space-y-1">
              <h4 className="text-[11px] font-semibold text-[#111111]">{lines[0].trim()}</h4>
              <Lines lines={lines.slice(1)} />
            </section>
          );
        }
        return <div key={i} className="space-y-1"><Lines lines={lines} /></div>;
      })}
    </div>
  );
}
