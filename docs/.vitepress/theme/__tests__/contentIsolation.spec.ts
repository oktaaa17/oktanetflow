import { describe, expect, it } from "vitest";
import { SUBDOMAIN_KEYS } from "../../shared/subdomains";
import {
  getCompanionPets,
  isCompanionPetId,
} from "../features/companion/data/companionPets";
import { getQuotesForPet } from "../features/companion/data/companionQuotes";
import { getCompanionStorageKey } from "../features/companion/utils/companionStorage";
import { getLofiTracks } from "../features/study-studio/lofi/lofiTracks";
import { getGlossaryTerms } from "../features/learning/data/glossaryTerms";
import { getBeginnerRoadmap } from "../features/learning/data/beginnerRoadmap";
import { getQuizBank } from "../features/learning/data/quizBank";
import { getCliFieldPack } from "../features/learning/data/cliMatrix";
import { getVideoCatalog } from "../features/videos/data/videoCatalog";
import { getTourSteps } from "../features/tour/data/tourTracks";
import { getLearningTracks } from "../features/learning/data/trackRegistry";

describe("content-based isolation across all 7 subdomain fields", () => {
  it("resolves field-specific companion pets, quotes, and storage keys with net fallback", () => {
    expect(getCompanionStorageKey("net")).toBe("oktanetflow:companion:v1");
    expect(getCompanionStorageKey("sys")).toBe("oktaflow:sys:companion:v1");

    for (const site of SUBDOMAIN_KEYS) {
      const pets = getCompanionPets(site);
      expect(pets.length).toBeGreaterThanOrEqual(4);
      expect(isCompanionPetId(pets[0].id, site)).toBe(true);
      expect(getQuotesForPet(pets[0].id, site).length).toBeGreaterThanOrEqual(2);
    }

    expect(getCompanionPets("sys")[0].id).toBe("terminal");
    expect(getCompanionPets("fit")[0].id).toBe("dumbbell");
    expect(getCompanionPets("net").map((p) => p.id)).toEqual([
      "rj45",
      "router",
      "packet",
      "switch",
    ]);
  });

  it("resolves field-isolated lofi tracks, kamus/glossary, roadmaps, videos, quizzes, CLI packs, and tour steps", () => {
    for (const site of SUBDOMAIN_KEYS) {
      expect(getLofiTracks(site).length).toBeGreaterThanOrEqual(5);
      expect(getGlossaryTerms(site).length).toBeGreaterThanOrEqual(2);
      expect(getBeginnerRoadmap(site).length).toBeGreaterThanOrEqual(1);
      expect(getVideoCatalog(site)["guide-intro"].length).toBeGreaterThanOrEqual(1);
      expect(getTourSteps(site)[0].id).toBe("site-welcome");
      expect(getTourSteps(site)[1].id).toBe("site-subdomain-switcher");

      const cli = getCliFieldPack(site);
      expect(cli.vendors.length).toBeGreaterThanOrEqual(3);
      expect(cli.tasks.length).toBeGreaterThanOrEqual(1);
    }

    // Specific field isolations check
    expect(getLofiTracks("sys")[0].title).toBe("Kernel Space Chill");
    expect(getGlossaryTerms("fit")[0].id).toBe("progressive-overload");
    expect(getQuizBank("sys")["field-intro"]?.questions.length).toBeGreaterThan(0);
    expect(getCliFieldPack("net").showNetworkParams).toBe(true);
    expect(getCliFieldPack("sys").showNetworkParams).toBe(false);
    // Edit falls back to net CLI pack cleanly when no override is needed
    expect(getCliFieldPack("edit").vendors.length).toBe(5);

    // Active Grind track registries isolate sys, host, fit and preserve net
    expect(Object.keys(getLearningTracks("net"))).toContain("juniper");
    expect(getLearningTracks("net").juniper?.labs.length).toBe(4);
    expect(getLearningTracks("sys")["sys-ecosystem"]?.labs.length).toBe(2);
    expect(getLearningTracks("host")["host-platforms"]?.labs.length).toBe(2);
    expect(getLearningTracks("fit")["fit-programs"]?.labs.length).toBe(3);
  });
});
