import { ExtractedData, TransformedDocument, TransformedPage } from "../types";
import { CONFIG } from "../constants/config";

export class DataTransformer {
  public transformData(rawData: ExtractedData): TransformedDocument {
    const transformedPages: TransformedPage[] = rawData.pages.map(
      (text, index) => {
        const cleanText = text.replace(/\s+/g, " ").trim();
        const headingMatch = cleanText.match(CONFIG.HEADING_REGEX);
        const sectionHeading = headingMatch
          ? headingMatch[0].toUpperCase()
          : null;
        const keywordCount = this.calculateKeywordDensity(
          cleanText,
          CONFIG.ACCESSIBILITY_KEYWORDS,
        );

        return {
          page_number: index + 1,
          raw_text: cleanText,
          section_heading: sectionHeading,
          accessibility_keyword_count: keywordCount,
        };
      },
    );

    return {
      metadata: rawData.metadata,
      pages: transformedPages,
    };
  }

  private calculateKeywordDensity(
    text: string,
    keywords: readonly string[],
  ): number {
    let count = 0;
    const lowerCaseText = text.toLowerCase();

    for (const keyword of keywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, "g");
      const matches = lowerCaseText.match(regex);
      if (matches) {
        count += matches.length;
      }
    }

    return count;
  }
}
