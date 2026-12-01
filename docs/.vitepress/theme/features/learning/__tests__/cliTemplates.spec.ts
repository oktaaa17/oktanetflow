import { describe, expect, it } from "vitest";
import {
  CLI_MATRIX_TASKS,
  CLI_VENDORS,
  DEFAULT_CLI_PARAMS,
  renderCliCommand,
} from "../data/cliMatrix";
import { QUIZ_BANK } from "../data/quizBank";

describe("multi-vendor CLI comparator matrix & comprehension quiz bank", () => {
  it("renders all vendor CLI templates cleanly without unresolved placeholders", () => {
    expect(CLI_VENDORS.length).toBe(5);
    expect(CLI_MATRIX_TASKS.length).toBeGreaterThanOrEqual(5);

    for (const task of CLI_MATRIX_TASKS) {
      for (const vendor of CLI_VENDORS) {
        const rendered = renderCliCommand(task.commands[vendor.id], {
          ...DEFAULT_CLI_PARAMS,
          vlanId: "20",
          vlanName: "GUEST",
          ipAddress: "10.20.0.1",
          prefix: "26",
          gateway: "10.20.0.62",
          ospfArea: "10",
        });
        expect(rendered).not.toMatch(/\{[a-zA-Z]+\}/);
      }
    }
  });

  it("computes subnet masks & OSPF wildcards accurately from prefix length", () => {
    const ciscoIp = CLI_MATRIX_TASKS.find((t) => t.id === "interface-ip")!;
    expect(
      renderCliCommand(ciscoIp.commands.cisco, {
        ...DEFAULT_CLI_PARAMS,
        vlanId: "30",
        ipAddress: "172.16.30.1",
        prefix: "26",
      })
    ).toContain("255.255.255.192");

    const ciscoOspf = CLI_MATRIX_TASKS.find((t) => t.id === "ospf-single-area")!;
    expect(
      renderCliCommand(ciscoOspf.commands.cisco, {
        ...DEFAULT_CLI_PARAMS,
        prefix: "26",
      })
    ).toContain("0.0.0.63");
  });

  it("provides bilingual 3-question comprehension checks for all foundational guides", () => {
    for (const entry of Object.values(QUIZ_BANK)) {
      expect(entry.questions.length).toBe(3);
      for (const q of entry.questions) {
        expect(q.options.id.length).toBe(q.options.en.length);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.id.length);
      }
    }
  });
});
