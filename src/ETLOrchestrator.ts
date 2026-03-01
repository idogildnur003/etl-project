import { CONFIG } from "./constants/config";
import DatabaseClient from "./db";
import {
  PDFExtractor,
  DataTransformer,
  DataLoader,
  QueryRunner,
} from "./services";

export class ETLOrchestrator {
  constructor(
    private db: DatabaseClient,
    private pdfExtractor: PDFExtractor,
    private dataTransformer: DataTransformer,
    private dataLoader: DataLoader,
    private queryRunner: QueryRunner
  ) {}

  public async run() {
    await this.db.connect();

    try {
      console.log(">>> PHASE 1: EXTRACTION");
      const rawData = await this.pdfExtractor.extractData(CONFIG.INPUT_PDF_PATH);
      console.log(
        `Extracted ${rawData.metadata.totalPages} pages from ${rawData.metadata.fileName}.
`
      );

      console.log(">>> PHASE 2: TRANSFORMATION");
      const transformedData = this.dataTransformer.transformData(rawData);
      console.log("Transformed data and enriched analytical metrics.");

      console.log(">>> PHASE 3: LOADING");
      await this.dataLoader.loadData(this.db, transformedData);
      console.log("Loaded data into SQLite database.");

      await this.queryRunner.runQueries(this.db);
    } finally {
      await this.db.close();
    }
  }
}
