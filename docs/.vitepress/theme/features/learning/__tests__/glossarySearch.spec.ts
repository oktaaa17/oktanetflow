import { describe, expect, it } from "vitest";
import { GLOSSARY_TERMS } from "../data/glossaryTerms";
import { filterGlossaryTerms } from "../utils/glossarySearch";

describe("beginner network glossary search", () => {
  it("curates at least 18 bilingual networking concepts with analogies", () => {
    expect(GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(18);
    for (const item of GLOSSARY_TERMS) {
      expect(item.meaning.id.length).toBeGreaterThan(0);
      expect(item.meaning.en.length).toBeGreaterThan(0);
      expect(item.analogy.id.length).toBeGreaterThan(0);
      expect(item.analogy.en.length).toBeGreaterThan(0);
      expect(item.relatedPath.startsWith("/")).toBe(true);
    }
  });

  it("filters accurately by query and level", () => {
    const arpMatches = filterGlossaryTerms(GLOSSARY_TERMS, "arp", "all");
    expect(arpMatches.some((t) => t.id === "arp")).toBe(true);

    const intermediateOnly = filterGlossaryTerms(
      GLOSSARY_TERMS,
      "",
      "intermediate"
    );
    expect(intermediateOnly.length).toBeGreaterThanOrEqual(3);
    expect(intermediateOnly.every((t) => t.level === "intermediate")).toBe(true);
  });
});
