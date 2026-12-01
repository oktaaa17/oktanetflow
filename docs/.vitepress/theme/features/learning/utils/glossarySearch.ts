import type { GlossaryEntry, GlossaryLevel } from "../data/glossaryTerms";

export function filterGlossaryTerms(
  entries: GlossaryEntry[],
  query: string,
  level: "all" | GlossaryLevel
): GlossaryEntry[] {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (level !== "all" && entry.level !== level) return false;
    if (!normalized) return true;
    const haystack = [
      entry.term,
      entry.meaning.id,
      entry.meaning.en,
      entry.analogy.id,
      entry.analogy.en,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}
