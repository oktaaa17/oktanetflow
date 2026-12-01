import { describe, expect, it } from "vitest";
import {
  isTrackableLessonRoute,
  normalizeDocRoute,
  readAllNotes,
  readLastLesson,
  upsertPageNote,
} from "../utils/notesStorage";

describe("beginner space study notes, pace & last lesson storage", () => {
  it("normalizes routes symmetrically between id and /en/ locales", () => {
    expect(normalizeDocRoute("/en/guide/layer-2/vlans.html")).toBe(
      "/guide/layer-2/vlans"
    );
    expect(isTrackableLessonRoute("/guide/layer-2/vlans")).toBe(true);
    expect(isTrackableLessonRoute("/about/support")).toBe(false);
    expect(isTrackableLessonRoute("/")).toBe(false);
  });

  it("reads empty/null safely under SSR when window is undefined", () => {
    expect(readLastLesson()).toBeNull();
    expect(readAllNotes()).toEqual({});
  });

  it("upserts personal notes & comfort pace cleanly and prunes empty entries", () => {
    let map = {};
    map = upsertPageNote(
      map,
      "/en/guide/layer-2/vlans",
      "Remember native VLAN mismatch",
      "comfortable"
    );
    expect(Object.keys(map)).toEqual(["/guide/layer-2/vlans"]);

    map = upsertPageNote(map, "/guide/layer-2/vlans", "   ", null);
    expect(map).toEqual({});
  });
});
