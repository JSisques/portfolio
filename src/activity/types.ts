// ADR-0043: the public commits of the build calendar. Private repositories are
// dropped by the adapter, so nothing here can name one.

/** Commits of one public repository on one UTC day. */
export interface Contribution {
  /** `YYYY-MM-DD`. */
  date: string;
  /** `owner/name`. */
  repository: string;
  name: string;
  url: string;
  commits: number;
}

export interface Activity {
  /** Last day of the calendar (`YYYY-MM-DD`): the build date. */
  end: string;
  contributions: Contribution[];
}
