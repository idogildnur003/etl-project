import path from "path";

export const CONFIG = {
  INPUT_PDF_PATH: path.resolve(__dirname, "../../FBC-115-163.pdf"),

  DATABASE_PATH: path.resolve(__dirname, "../../accessibility-data.sqlite"),

  // Analytical Enrichment Parameters
  // Keywords used to determine if a page is relevant to Accessibility Code Compliance
  ACCESSIBILITY_KEYWORDS: [
    "accessibility",
    "ada",
    "compliance",
    "accessible",
    "wheelchair",
    "ramp",
    "clearance",
    "slope",
    "route",
    "handrail",
  ],

  // The threshold used in Query 3 to filter relevant pages
  KEYWORD_THRESHOLD: 1,

  // Regex pattern for identifying section headings (e.g., "Section 101.1", "Chapter 11")
  HEADING_REGEX: /(?:Section|Chapter)\s+[A-Z0-9]+(?:\.[A-Z0-9]+)?/i,
} as const;