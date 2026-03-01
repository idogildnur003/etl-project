import fs from "fs/promises";
import path from "path";
import { ExtractedData } from "../types";
import { PDFParse } from "pdf-parse";

export class PDFExtractor {
  public async extractData(filePath: string): Promise<ExtractedData> {
    const dataBuffer = await fs.readFile(filePath);
    
    // Initialize the parser with the file buffer (v2 class-based API)
    const parser = new PDFParse({ data: dataBuffer });

    try {
      // Extract text from all pages
      const result = await parser.getText();

      // Map the pages to our expected format
      // Ensure pages are sorted by page number (though usually they are sequential)
      const pages = result.pages
        .sort((a, b) => a.num - b.num)
        .map((p) => p.text.replace(/\s+/g, " ").trim());

      return {
        metadata: {
          fileName: path.basename(filePath),
          totalPages: result.total,
        },
        pages: pages,
      };
    } catch (error) {
      throw new Error(
        `Extraction Error on file ${filePath}: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    } finally {
      // Clean up resources (workers, etc.)
      await parser.destroy();
    }
  }
}
