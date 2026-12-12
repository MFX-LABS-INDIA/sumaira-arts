import { beforeEach, describe, expect, it } from "vitest";
import {
  formatReferenceId,
  nextClientSequence,
  resetServerSequences,
  resolveServerSequence,
  syncClientSequence,
} from "./reference-id";

describe("Unified Global Reference ID Series", () => {
  beforeEach(() => {
    resetServerSequences();
    window.localStorage.clear();
  });

  it("increments one continuous global sequence per series across different customers", async () => {
    const id1 = formatReferenceId(
      "Moideen Mashad",
      "9544345664",
      "ORD",
      await resolveServerSequence("ORD"),
    );
    const id2 = formatReferenceId(
      "Nafeesa Muna",
      "9876544567",
      "ORD",
      await resolveServerSequence("ORD"),
    );
    const id3 = formatReferenceId(
      "Moideen Mashad",
      "9544345664",
      "ORD",
      await resolveServerSequence("ORD"),
    );
    const id4 = formatReferenceId(
      "Moideen Mashad",
      "9544345664",
      "ORD",
      await resolveServerSequence("ORD"),
    );
    const id5 = formatReferenceId(
      "Nafeesa Muna",
      "9876544567",
      "ORD",
      await resolveServerSequence("ORD"),
    );

    expect(id1).toBe("MOID-5664-SA-ORD-001");
    expect(id2).toBe("NAFE-4567-SA-ORD-002");
    expect(id3).toBe("MOID-5664-SA-ORD-003");
    expect(id4).toBe("MOID-5664-SA-ORD-004");
    expect(id5).toBe("NAFE-4567-SA-ORD-005");
  });

  it("keeps ORD, WRK, and LVE on independent global series starting from 001", async () => {
    expect(
      formatReferenceId("Moideen Mashad", "9544345664", "ORD", await resolveServerSequence("ORD")),
    ).toBe("MOID-5664-SA-ORD-001");
    expect(
      formatReferenceId("Nafeesa Muna", "9876544567", "WRK", await resolveServerSequence("WRK")),
    ).toBe("NAFE-4567-SA-WRK-001");
    expect(
      formatReferenceId("Moideen Mashad", "9544345664", "LVE", await resolveServerSequence("LVE")),
    ).toBe("MOID-5664-SA-LVE-001");
    expect(
      formatReferenceId("Moideen Mashad", "9544345664", "WRK", await resolveServerSequence("WRK")),
    ).toBe("MOID-5664-SA-WRK-002");
  });

  it("advances client localStorage sequence per series and syncs upward from server", () => {
    expect(nextClientSequence("ORD")).toBe(1);
    expect(nextClientSequence("ORD")).toBe(2);
    expect(nextClientSequence("WRK")).toBe(1);
    syncClientSequence("ORD", 5);
    expect(nextClientSequence("ORD")).toBe(6);
  });
});
