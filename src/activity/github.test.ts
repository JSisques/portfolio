import { describe, expect, it, vi } from "vitest";
import {
  contributionWindows,
  fetchActivity,
  parseContributions,
} from "./github.js";

function entry(
  name: string,
  nodes: [string, number][],
  { isPrivate = false, hasNextPage = false } = {},
) {
  return {
    repository: {
      nameWithOwner: `JSisques/${name}`,
      name,
      url: `https://github.com/JSisques/${name}`,
      isPrivate,
    },
    contributions: {
      pageInfo: { hasNextPage },
      nodes: nodes.map(([date, commitCount]) => ({
        occurredAt: `${date}T08:00:00Z`,
        commitCount,
      })),
    },
  };
}

const collection = (...entries: unknown[]) => ({
  commitContributionsByRepository: entries,
});

const respond = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(
    async () => new Response(JSON.stringify(body), { status }),
  );

const options = { token: "secret-token", end: "2026-12-24" };

describe("contribution windows", () => {
  it("cover the 365 days ending on the build date, at most a month each", () => {
    const windows = contributionWindows("2026-12-24");
    const days = windows.flatMap(({ from, to }) => {
      const list: string[] = [];
      for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) {
        list.push(new Date(t).toISOString().slice(0, 10));
      }
      expect(list.length).toBeLessThanOrEqual(28);
      return list;
    });
    expect(days).toHaveLength(365);
    expect(new Set(days).size).toBe(365);
    expect(days[0]).toBe("2025-12-25");
    expect(days.at(-1)).toBe("2026-12-24");
  });
});

describe("contribution parsing", () => {
  it("lists the commits of each repository and UTC day", () => {
    expect(
      parseContributions([
        collection(entry("portfolio", [["2026-12-01", 3]])),
        collection(entry("homelab", [["2026-11-02", 2]])),
      ]),
    ).toEqual([
      {
        date: "2026-12-01",
        repository: "JSisques/portfolio",
        name: "portfolio",
        url: "https://github.com/JSisques/portfolio",
        commits: 3,
      },
      {
        date: "2026-11-02",
        repository: "JSisques/homelab",
        name: "homelab",
        url: "https://github.com/JSisques/homelab",
        commits: 2,
      },
    ]);
  });

  it("drops private repositories: no name or count reaches the result", () => {
    const result = parseContributions([
      collection(
        entry("secret-project", [["2026-12-01", 999]], {
          isPrivate: true,
          // Not even its truncation is reported.
          hasNextPage: true,
        }),
        entry("portfolio", [["2026-12-01", 3]]),
      ),
    ]);
    expect(result).toHaveLength(1);
    expect(JSON.stringify(result)).not.toMatch(/secret-project|999/);
  });

  it("fails when a window reaches the repository limit", () => {
    const entries = Array.from({ length: 100 }, (_, i) =>
      entry(`repo-${i}`, [["2026-12-01", 1]]),
    );
    expect(() => parseContributions([collection(...entries)])).toThrow(
      /100 repositories/,
    );
  });

  it("fails when a repository has more contribution days than returned", () => {
    expect(() =>
      parseContributions([
        collection(entry("portfolio", [], { hasNextPage: true })),
      ]),
    ).toThrow(/contribution days/);
  });

  it("fails on a malformed collection", () => {
    expect(() => parseContributions([{}])).toThrow(/Invalid/);
  });
});

describe("activity request", () => {
  it("queries every window as an alias of one authenticated request", async () => {
    const fetchImpl = respond({
      data: {
        user: {
          w0: collection(entry("portfolio", [["2026-01-01", 1]])),
          w1: collection(entry("portfolio", [["2026-02-01", 2]])),
        },
      },
    });
    const activity = await fetchActivity({ ...options, fetch: fetchImpl });
    expect(activity.end).toBe("2026-12-24");
    expect(activity.contributions.map((c) => c.commits)).toEqual([1, 2]);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe("https://api.github.com/graphql");
    expect(new Headers(init?.headers).get("authorization")).toBe(
      "Bearer secret-token",
    );
    const { query } = JSON.parse(init?.body as string) as { query: string };
    expect(query).toContain('user(login: "JSisques")');
    expect(query).toContain("isPrivate");
    expect(query.match(/w\d+: contributionsCollection/g)).toHaveLength(14);
  });

  it.each([
    ["an HTTP error", respond({}, 401), /HTTP 401/],
    [
      "a GraphQL error",
      respond({ data: null, errors: [{ message: "rate limited" }] }),
      /rate limited/,
    ],
    ["a missing user", respond({ data: { user: null } }), /Invalid/],
    [
      "a network error",
      vi.fn<typeof fetch>(async () => {
        throw new TypeError("invalid header value: Bearer secret-token");
      }),
      /Failed to fetch/,
    ],
  ])(
    "fails on %s without printing the token",
    async (_, fetchImpl, message) => {
      const error = await fetchActivity({ ...options, fetch: fetchImpl }).then(
        () => undefined,
        (reason: unknown) => reason as Error,
      );
      expect(error?.message).toMatch(message);
      expect(`${error?.message} ${String(error?.cause)}`).not.toContain(
        "secret-token",
      );
    },
  );
});
