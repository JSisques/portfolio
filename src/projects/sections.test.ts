import { describe, expect, it } from "vitest";
import { projectSections } from "./sections.js";

const ADR = "https://github.com/JSisques/x/blob/main/docs/adr/0001-x.md";

const page = ({
  does = "<ul>\n<li>One</li>\n</ul>",
  decisions = "",
} = {}) => `<h2 id="a">The problem</h2>
<p>Lead <code>x</code>.</p>
<p>More.</p>
<h2 id="b">What it does</h2>
${does}
<h2 id="c">How it was built</h2>
<p>Built.</p>
<h2 id="d">Decisions</h2>
<p>Intro.</p>
<ul>
${decisions}
</ul>
<h2 id="e">Status</h2>
<p>Done.</p>`;

const sections = (options = {}) =>
  projectSections(page(options), "x", "Read the decision");

describe("projectSections", () => {
  it("splits the body into the five sections of the template", () => {
    const { problem, does, built, decisions, status } = sections();
    expect(
      [problem, does, built, decisions, status].map(({ title }) => title),
    ).toEqual([
      "The problem",
      "What it does",
      "How it was built",
      "Decisions",
      "Status",
    ]);
    expect(problem.html).toBe("<p>Lead <code>x</code>.</p>\n<p>More.</p>");
    expect(built.html).toBe("<p>Built.</p>");
    expect(status.html).toBe("<p>Done.</p>");
  });

  it("fails naming the project when a section is missing", () => {
    expect(() =>
      projectSections("<h2>The problem</h2><p>x</p>", "homelab", "Read"),
    ).toThrow(/homelab.*five sections/);
  });

  it.each([
    ["<strong>Side bar.</strong> Lists it.", "Side bar", "Lists it."],
    ["<strong>Side bar</strong>: lists it.", "Side bar", "Lists it."],
    ["<strong>Side bar</strong>, once.", "Side bar", "Once."],
    [
      "<strong>Panel:</strong> <code>ui</code> opens.",
      "Panel",
      "<code>ui</code> opens.",
    ],
  ])("turns the bold start of an item into a heading: %s", (item, h, text) => {
    const { does } = sections({ does: `<ul>\n<li>${item}</li>\n</ul>` });
    expect(does.html).toBe(`<ul>\n<li><h3>${h}</h3><p>${text}</p></li>\n</ul>`);
  });

  it("leaves an item without a bold start as it is", () => {
    expect(sections().does.html).toBe("<ul>\n<li>One</li>\n</ul>");
  });

  it("closes a decision with a link that names it", () => {
    const { decisions } = sections({
      decisions: `<li><strong>Pull, never push.</strong> Nothing enters (<a href="${ADR}">ADR-0001</a>).</li>`,
    });
    expect(decisions.html).toContain("<p>Intro.</p>");
    expect(decisions.html).toContain(
      `<li><h3>Pull, never push</h3><div><p>Nothing enters.</p><p><a href="${ADR}">Read the decision<span class="sr-only">: Pull, never push</span></a></p></div></li>`,
    );
    expect(decisions.html).not.toContain("ADR-0001");
  });

  it("keeps a decision without a link or without a text", () => {
    const { decisions } = sections({
      decisions: `<li><strong>Signal.</strong> Applied.</li>\n<li><strong>Alive</strong> (<a href="${ADR}">ADR-0001</a>).</li>`,
    });
    expect(decisions.html).toContain(
      "<li><h3>Signal</h3><div><p>Applied.</p></div></li>",
    );
    expect(decisions.html).toContain(
      `<li><h3>Alive</h3><div><p><a href="${ADR}">`,
    );
  });
});
