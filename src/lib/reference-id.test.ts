import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatReferenceId,
  resetServerSequences,
  resolveServerSequence,
} from "./reference-id";

describe("Unified Global Reference ID Series", () => {
  beforeEach(() => {
    resetServerSequences();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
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

  it("uses an atomic persistent counter when the store is configured", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://kv.example.test");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
    let counter = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ result: ++counter }), { status: 200 })),
    );

    expect(await resolveServerSequence("ORD")).toBe(1);
    expect(await resolveServerSequence("ORD")).toBe(2);
    expect(await resolveServerSequence("ORD")).toBe(3);
  });

  it("never repeats a number when the store is unreachable", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://kv.example.test");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 503 })));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const seen = new Set<number>();
    for (let i = 0; i < 25; i += 1) seen.add(await resolveServerSequence("ORD"));
    expect(seen.size).toBe(25);
  });
});
