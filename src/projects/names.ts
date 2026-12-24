/** `ddd-kit` for `JSisques/ddd-kit`. */
export function repositoryName(fullName: string): string {
  return fullName.split("/").at(-1) as string;
}
