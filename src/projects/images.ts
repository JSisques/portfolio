import type { ImageMetadata } from "astro";

// ADR-0039: project screenshots are personal content (ADR-0027), keyed by
// repository from the file name (`agent-radar.png` belongs to
// `JSisques/agent-radar`).
const screenshots = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/personal/projects/*.{jpg,jpeg,png,webp,avif}",
  { eager: true },
);

export function projectImages(
  repositories: readonly string[],
): Record<string, ImageMetadata> {
  const images: Record<string, ImageMetadata> = {};
  for (const repository of repositories) {
    const name = repository.split("/")[1];
    const match = Object.entries(screenshots).find(([path]) =>
      path.split("/").pop()?.startsWith(`${name}.`),
    );
    if (match) images[repository] = match[1].default;
  }
  return images;
}
