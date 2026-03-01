import DatabaseClient from "../db";
import { TransformedDocument } from "../types";

export class DataLoader {
  public async loadData(
    db: DatabaseClient,
    data: TransformedDocument,
  ): Promise<void> {
    try {
      await this.initializeSchema(db);

      const docResult = await db.run(
        `INSERT INTO documents (file_name, total_pages) VALUES (?, ?)`,
        [data.metadata.fileName, data.metadata.totalPages],
      );
      const documentId = docResult.lastID;

      await db.run("BEGIN TRANSACTION");

      for (const page of data.pages) {
        await db.run(
          `INSERT INTO page_content 
                (document_id, page_number, raw_text, section_heading, accessibility_keyword_count) 
                VALUES (?, ?, ?, ?, ?)`,
          [
            documentId,
            page.page_number,
            page.raw_text,
            page.section_heading,
            page.accessibility_keyword_count,
          ],
        );
      }

      await db.run("COMMIT");
    } catch (error) {
      await db.run("ROLLBACK").catch(() => {});
      if (error instanceof Error) {
        throw new Error(`Load Phase Failed: ${error.message}`);
      }
      throw new Error("An unknown error occurred during the Load phase.");
    }
  }

  private async initializeSchema(db: DatabaseClient): Promise<void> {
    await db.run(`
        CREATE TABLE IF NOT EXISTS documents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_name TEXT NOT NULL,
            total_pages INTEGER NOT NULL,
            processed_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
    await db.run(`
        CREATE TABLE IF NOT EXISTS page_content (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            document_id INTEGER NOT NULL,
            page_number INTEGER NOT NULL,
            raw_text TEXT NOT NULL,
            section_heading TEXT,
            accessibility_keyword_count INTEGER DEFAULT 0,
            FOREIGN KEY (document_id) REFERENCES documents(id)
        );
    `);
    await db.run(`DELETE FROM page_content;`);
    await db.run(`DELETE FROM documents;`);
  }
}
