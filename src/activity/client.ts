import { addDays } from "./dates.js";
import { commitLabel, longDate } from "./format.js";

// The server renders the grid and the initial detail; this adds choosing a day
// and moving with the arrows. All text goes in with textContent.

interface DayData {
  repositories: [name: string, url: string][];
  /** Day index to `[repository index, commits]`, most commits first. */
  days: Record<number, [number, number][]>;
}

function element(tag: string, text = ""): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export function initCalendar(section: HTMLElement): void {
  const data = JSON.parse(section.dataset.activity ?? "") as DayData;
  const { start = "", empty = "" } = section.dataset;
  const locale = document.documentElement.lang;
  const grid = section.querySelector<HTMLElement>("[data-build-grid]")!;
  const detail = section.querySelector<HTMLElement>("[data-build-detail]")!;
  const days = [...grid.querySelectorAll("button")];
  let current = days.findIndex((day) => day.tabIndex === 0);

  const select = (index: number) => {
    days[current]!.tabIndex = -1;
    days[current]!.setAttribute("aria-pressed", "false");
    current = index;
    days[current]!.tabIndex = 0;
    days[current]!.setAttribute("aria-pressed", "true");

    const items = data.days[index] ?? [];
    const total = items.reduce((sum, [, commits]) => sum + commits, 0);
    const summary = element("div");
    summary.append(
      element("h3", longDate(locale, addDays(start, index))),
      element("p", total > 0 ? commitLabel(locale, total) : empty),
    );
    const list = element("ul");
    for (const [repository, commits] of items) {
      const [name, url] = data.repositories[repository]!;
      const link = element("a", name) as HTMLAnchorElement;
      link.href = url;
      const item = element("li");
      item.append(link, element("span", commitLabel(locale, commits)));
      list.append(item);
    }
    detail.replaceChildren(summary, list);
  };

  grid.addEventListener("click", (event) => {
    const index = days.indexOf(event.target as HTMLButtonElement);
    if (index !== -1) select(index);
  });
  // A column is a week: up and down move a day, left and right a week.
  grid.addEventListener("keydown", (event) => {
    const step = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: -7,
      ArrowRight: 7,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    select(Math.min(days.length - 1, Math.max(0, current + step)));
    days[current]!.focus();
  });
}
