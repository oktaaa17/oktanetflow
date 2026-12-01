import { describe, expect, it } from "vitest";
import { SUPPORT_CONFIG } from "../data/supportConfig";

describe("support & donations configuration", () => {
  it("exposes QRIS image path, apps list, and bilingual transparency items", () => {
    expect(SUPPORT_CONFIG.qrisImagePath).toBe("/qris-oktanetflow.png");
    expect(SUPPORT_CONFIG.supportedApps.length).toBeGreaterThanOrEqual(4);
    expect(SUPPORT_CONFIG.channels.length).toBeGreaterThanOrEqual(4);
    expect(SUPPORT_CONFIG.transparencyItems.length).toBeGreaterThanOrEqual(3);

    for (const channel of SUPPORT_CONFIG.channels) {
      expect(channel.name.length).toBeGreaterThan(0);
      expect(channel.description.id.length).toBeGreaterThan(0);
      expect(channel.description.en.length).toBeGreaterThan(0);
    }
  });
});
