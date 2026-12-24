import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadActivity } from "./load.js";

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "activity-"));
});
afterEach(async () => {
  vi.restoreAllMocks();
  await rm(dir, { recursive: true, force: true });
});

async function fixture(content: unknown) {
  const path = join(dir, "github.json");
  await writeFile(path, JSON.stringify(content));
  return path;
}

const empty = {
  data: { user: { w0: { commitContributionsByRepository: [] } } },
};

describe("activity loading", () => {
  it("reads the fixture, its end date included, without calling the API", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const path = await fixture({
      activity: { end: "2026-03-31", collections: [] },
    });
    const activity = await loadActivity(
      { GITHUB_DATA_FIXTURE: path, GITHUB_TOKEN: "secret" },
      fetchImpl,
    );
    expect(activity).toEqual({ end: "2026-03-31", contributions: [] });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fails on a fixture without activity", async () => {
    const path = await fixture({});
    await expect(loadActivity({ GITHUB_DATA_FIXTURE: path })).rejects.toThrow(
      /fixture/i,
    );
  });

  it("calls the API with the token, ending on the build date in UTC", async () => {
    const fetchImpl = vi.fn<typeof fetch>(
      async () => new Response(JSON.stringify(empty)),
    );
    const activity = await loadActivity(
      { GITHUB_TOKEN: "secret" },
      fetchImpl,
      new Date("2026-12-24T23:30:00Z"),
    );
    expect(activity?.end).toBe("2026-12-24");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("warns once and returns nothing without a token", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = vi.fn<typeof fetch>();
    expect(await loadActivity({ GITHUB_TOKEN: "" }, fetchImpl)).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toContain("GITHUB_TOKEN");
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
