/**
 * Core metadata extracted from the source document.
 */
export interface DocumentMetadata {
  fileName: string;
  totalPages: number;
}

/**
 * The output of the Extraction phase (Phase 1).
 */
export interface ExtractedData {
  metadata: DocumentMetadata;
  pages: string[]; // Array where index + 1 represents the page number
}

/**
 * A single structured page ready for database insertion.
 * Represents a row in the 'page_content' table.
 */
export interface TransformedPage {
  page_number: number;
  raw_text: string;
  section_heading: string | null;
  accessibility_keyword_count: number;
}

/**
 * The full output of the Transformation phase (Phase 2).
 */
export interface TransformedDocument {
  metadata: DocumentMetadata;
  pages: TransformedPage[];
}
