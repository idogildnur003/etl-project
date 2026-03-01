import { CONFIG } from "./constants/config";
import DatabaseClient from "./db";
import {
  PDFExtractor,
  DataTransformer,
  DataLoader,
  QueryRunner,
} from "./services";
import { ETLOrchestrator } from "./ETLOrchestrator";

async function main() {
  const db = new DatabaseClient(CONFIG.DATABASE_PATH);
  const pdfExtractor = new PDFExtractor();
  const dataTransformer = new DataTransformer();
  const dataLoader = new DataLoader();
  const queryRunner = new QueryRunner();

  const orchestrator = new ETLOrchestrator(
    db,
    pdfExtractor,
    dataTransformer,
    dataLoader,
    queryRunner
  );

  try {
    console.log("Starting ETL Pipeline...\n");
    await orchestrator.run();
    console.log("ETL Pipeline completed successfully!");
  } catch (error) {
    if (error instanceof Error) {
      console.error(`\n[Pipeline Error] ${error.message}`);
    } else {
      console.error("\n[Pipeline Error] An unexpected error occurred.");
    }
    process.exit(1);
  }
}

main();
