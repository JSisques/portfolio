import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import {
  aboutSchema,
  educationSchema,
  experienceSchema,
  projectSchema,
} from "./content/schemas.js";

// One file per entry and locale, for example `about/es.yaml` or
// `experience/en/role-slug.yaml`.
const about = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/about" }),
  schema: aboutSchema,
});

const experience = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/experience" }),
  schema: experienceSchema,
});

// ADR-0041: Markdown, so the body holds the detail page text
// (docs/project-page-template.md).
const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: projectSchema,
});

const education = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/education" }),
  schema: educationSchema,
});

export const collections = { about, experience, projects, education };
