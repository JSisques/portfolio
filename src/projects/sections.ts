// ADR-0046: the detail page gives each section of the template
// (docs/project-page-template.md) its own layout, so the HTML rendered from
// the Markdown body is split here. The input is the owner's own content.

export interface ProjectSection {
  title: string;
  html: string;
}

export interface ProjectSections {
  problem: ProjectSection;
  does: ProjectSection;
  built: ProjectSection;
  decisions: ProjectSection;
  status: ProjectSection;
}

/** A body that does not follow the template fails the build (ADR-0036). */
export function projectSections(
  html: string,
  slug: string,
  decisionLabel: string,
): ProjectSections {
  const [problem, does, built, decisions, status, ...rest] = [
    ...html.matchAll(/<h2\b[^>]*>(.*?)<\/h2>(.*?)(?=<h2\b|$)/gs),
  ].map((match) => ({ title: match[1]!, html: match[2]!.trim() }));
  if (!problem || !does || !built || !decisions || !status || rest.length) {
    throw new Error(
      `Project page for ${slug} must have the five sections of docs/project-page-template.md`,
    );
  }
  return {
    problem,
    does: {
      ...does,
      html: titledItems(does.html, (_, text) => paragraph(text)),
    },
    built,
    decisions: {
      ...decisions,
      html: titledItems(decisions.html, (title, text) => {
        const [, before = text, href] =
          /^(.*?)\s*\(<a href="([^"]+)">[^<]*<\/a>\)\.?$/s.exec(text) ?? [];
        const reason = href && before ? `${before}.` : before;
        const link =
          href &&
          `<p><a href="${href}">${decisionLabel}<span class="sr-only">: ${title}</span></a></p>`;
        return `<div>${paragraph(reason)}${link ?? ""}</div>`;
      }),
    },
    status,
  };
}

const paragraph = (text: string) => (text ? `<p>${text}</p>` : "");

// "**Title**: text" becomes a heading and a sentence of its own.
function titledItems(
  html: string,
  content: (title: string, text: string) => string,
): string {
  return html.replace(
    /<li><strong>(.*?)[.:]?<\/strong>[\s.,:]*(.*?)<\/li>/gs,
    (_, title: string, text: string) =>
      `<li><h3>${title}</h3>${content(title, text.charAt(0).toUpperCase() + text.slice(1))}</li>`,
  );
}
