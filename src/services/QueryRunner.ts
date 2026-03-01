import DatabaseClient from "../db";
import { CONFIG } from "../constants/config";
import { formatTable } from "../utils";
import { QUERIES } from "../constants/queries";

export class QueryRunner {
  public async runQueries(db: DatabaseClient): Promise<void> {
    console.log("\n==================================================");
    console.log("      PHASE 3: QUERY DEMONSTRATION");
    console.log("==================================================\n");

    console.log("--- Query 1 (Verification) ---");
    console.log("Selecting file_name and total_pages from documents table...\n");
    const result1 = await db.all<{ file_name: string; total_pages: number }>(
      QUERIES.DEMO.VERIFICATION,
    );
    const table1 = formatTable(result1, {
      rowKey: "file_name",
      columns: { "Total Pages": "total_pages" },
    });
    console.table(table1);

    console.log("\n--- Query 2 (Segmentation) ---");
    console.log("Selecting extracted text from a single page (Page 1)...\n");
    const result2 = await db.all<{ page_number: number; text_preview: string }>(
      QUERIES.DEMO.SEGMENTATION,
      [1], // Parameterized query for Page 1
    );
    const table2 = formatTable(result2, {
      rowKey: "page_number",
      rowKeyPrefix: "Page ",
      columns: { "Content Preview": "text_preview" },
    });
    console.table(table2);

    console.log("\n--- Query 3 (Analysis/Transformation) ---");
    console.log(
      `Selecting pages relevant to Accessibility Code (Keywords > ${CONFIG.KEYWORD_THRESHOLD})...\n`,
    );
    const result3 = await db.all<any>(QUERIES.DEMO.ANALYSIS, [
      CONFIG.KEYWORD_THRESHOLD,
    ]);

    if (result3.length > 0) {
      const table3 = formatTable(result3, {
        rowKey: "page_number",
        rowKeyPrefix: "Page ",
        columns: {
          Section: "section_heading",
          "Keyword Count": "accessibility_keyword_count",
        },
        fallbackValue: "N/A",
      });
      console.table(table3);
    } else {
      console.log(
        `No pages found with an accessibility keyword count > ${CONFIG.KEYWORD_THRESHOLD}.`,
      );
    }
    console.log("\n==================================================\n");
  }
}
