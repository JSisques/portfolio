import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";

const read = (path: string) =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");

const css = read("./global.css");
// The owner-approved design (ADR-0042) is the source of the color values.
const reference = read("../../design/home-redesign/09-marino.html");

/** Token name in global.css -> token name in the reference. */
const ROLES = {
  background: "bg",
  ink: "ink",
  mute: "mute",
  line: "line",
  chrome: "k",
  accent: "acc",
  hero: "hero",
  "on-hero": "heroInk",
  bust: "bust",
  mark: "mark",
  band: "band",
  focus: "focus",
  "calendar-0": "l0",
  "calendar-1": "l1",
  "calendar-2": "l2",
  "calendar-3": "l3",
  "calendar-4": "l4",
} as const;
// Text colors the reference writes in the calendar rules, not as tokens.
type Role = keyof typeof ROLES | "calendar-ink" | "calendar-mute";
type Theme = "light" | "dark";

function referenceTokens(selector: RegExp): Record<string, string> {
  const rule = selector.exec(reference)?.[1] ?? "";
  return Object.fromEntries(
    [...rule.matchAll(/--([\w]+):(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]),
  );
}
const base = referenceTokens(/:root\{(--bg[^}]*)\}/);
const expected = {
  light: base,
  dark: { ...base, ...referenceTokens(/\[data-theme=dark\]\{(--bg[^}]*)\}/) },
};

// A token is either per theme (`--light-x`, `--dark-x`) or shared (`--x`).
function token(theme: Theme, role: Role): string {
  const match =
    new RegExp(`--${theme}-${role}:\\s*(#[0-9a-f]{6})`, "i").exec(css) ??
    new RegExp(`--${role}:\\s*(#[0-9a-f]{6})`, "i").exec(css);
  return match?.[1]?.toLowerCase() ?? `--${theme}-${role} is missing`;
}

/** Text pairs, WCAG 2 AA (4.5:1). */
const PAIRS: ReadonlyArray<readonly [Role, Role]> = [
  ["ink", "background"],
  ["mute", "background"],
  ["accent", "background"],
  ["ink", "band"],
  ["on-hero", "hero"],
  ["on-hero", "bust"],
  ["on-hero", "chrome"],
  ["mark", "chrome"],
  ["calendar-ink", "chrome"],
  ["calendar-mute", "chrome"],
];

describe.each(["light", "dark"] as const)(
  "Marino palette, %s theme",
  (theme) => {
    it("uses the values of the approved design", () => {
      for (const [role, name] of Object.entries(ROLES)) {
        expect(token(theme, role as Role), role).toBe(expected[theme][name]);
      }
    });

    it("meets a 4.5:1 contrast ratio in every text pairing", () => {
      for (const [fg, bg] of PAIRS) {
        const ratio = contrastRatio(token(theme, fg), token(theme, bg));
        expect(ratio, `${fg}/${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    // WCAG 2 non-text contrast: the focus ring against the page and the band.
    it("keeps the focus ring at 3:1", () => {
      for (const bg of ["background", "band"] as const) {
        const ratio = contrastRatio(token(theme, "focus"), token(theme, bg));
        expect(ratio, `focus/${bg}`).toBeGreaterThanOrEqual(3);
      }
    });
  },
);

// ADR-0042: the favicon takes the navy of the design.
it("draws the favicon on the navy", () => {
  expect(read("../../public/personal/favicon.svg")).toContain(
    `fill="${base["acc"]}"`,
  );
});
