import { describe, it, expect } from "vitest";
import { projectEntry } from "./detail.js";

interface Entry {
  data:
    | { repository: string; locale: "es" | "en" }
    | { group: string; locale: "es" | "en" };
  body?: string;
}

const entries: Entry[] = [
  { data: { repository: "JSisques/homelab", locale: "es" }, body: "## Hi\n" },
  { data: { repository: "JSisques/homelab", locale: "en" }, body: "  \n" },
  { data: { repository: "JSisques/portfolio", locale: "en" } },
  { data: { group: "typescript-kits", locale: "es" }, body: "## Hi\n" },
];

function errorMessage(fn: () => void): string {
  try {
    fn();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return "";
}

// ADR-0041: a featured project without a body in a locale fails the build,
// and the message names the repository and the locale.
describe("projectEntry", () => {
  it("returns the entry of the repository in the locale", () => {
    expect(projectEntry(entries, "JSisques/homelab", "es")).toBe(entries[0]);
  });

  it("returns the entry of a grouped project by its slug", () => {
    expect(projectEntry(entries, "typescript-kits", "es")).toBe(entries[3]);
  });

  it("throws naming the repository and locale when the entry is missing", () => {
    const message = errorMessage(() =>
      projectEntry(entries, "JSisques/agent-radar", "es"),
    );
    expect(message).toContain("JSisques/agent-radar");
    expect(message).toContain("es");
  });

  it.each([
    ["blank", "JSisques/homelab"],
    ["absent", "JSisques/portfolio"],
  ])(
    "throws naming the repository and locale when the body is %s",
    (_, repository) => {
      const message = errorMessage(() =>
        projectEntry(entries, repository, "en"),
      );
      expect(message).toContain(repository);
      expect(message).toContain("en");
    },
  );
});
