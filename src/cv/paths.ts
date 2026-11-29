// ADR-0029: published location of the CV PDFs. Kept apart from the build
// integration, which loads Playwright, so pages can link to the PDFs.

// ADR-0027: the PDFs are personal content.
export const pdfDir = "personal";

export function pdfPath(locale: string): string {
  return `/${pdfDir}/cv-${locale}.pdf`;
}
