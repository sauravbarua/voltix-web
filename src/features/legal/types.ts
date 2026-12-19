export interface LegalSection {
  /** The anchor of the heading, also used by the table of contents (s1, s2, ...). */
  id: string;
  title: string;
  paragraphs: readonly string[];
}

export interface LegalDocument {
  title: string;
  /** The day of the last change, as YYYY-MM-DD. */
  updatedAt: string;
  sections: readonly LegalSection[];
}
