// ADR-0044: one project backed by several repositories, with its own slug.
export interface ProjectGroup {
  slug: string;
  repositories: readonly string[];
}

// S1 (issue #10): the owner's featured list. Order is the display order.
export const featuredProjects: readonly (string | ProjectGroup)[] = [
  {
    slug: "typescript-kits",
    repositories: [
      "JSisques/ddd-kit",
      "JSisques/nestjs-kit",
      "JSisques/react-kit",
    ],
  },
  "JSisques/portfolio",
  "JSisques/agent-radar",
  "JSisques/homelab",
];

/** Every repository the build reads from GitHub. */
export const featuredRepositories: readonly string[] = featuredProjects.flatMap(
  (project) => (typeof project === "string" ? [project] : project.repositories),
);
