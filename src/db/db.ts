import sqlite3 from "sqlite3";
import { CONFIG } from "../constants/config";

/**
 * A robust wrapper class for SQLite to provide Promise-based execution
 * and clean lifecycle management.
 */
export class DatabaseClient {
  private db: sqlite3.Database | null = null;
  private readonly dbPath: string;

  constructor(dbPath: string = CONFIG.DATABASE_PATH) {
    this.dbPath = dbPath;
  }

  /**
   * Opens the database connection.
   */
  public async connect(): Promise<void> {
    
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(
            new Error(
              `Failed to connect to SQLite at ${this.dbPath}: ${err.message}`,
            ),
          );
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Executes a DDL or DML query (CREATE, INSERT, UPDATE, DELETE).
   */
  public async run(
    sql: string,
    params: any[] = [],
  ): Promise<sqlite3.RunResult> {
    this.ensureConnection();

    return new Promise((resolve, reject) => {
      this.db!.run(sql, params, function (err) {
        if (err) {
          reject(
            new Error(`Query Execution Error: ${err.message}\nSQL: ${sql}`),
          );
        } else {
          resolve(this); // 'this' contains lastID and changes
        }
      });
    });
  }

  /**
   * Executes a DQL query (SELECT) and returns all matching rows.
   */
  public async all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    this.ensureConnection();

    return new Promise((resolve, reject) => {
      this.db!.all(sql, params, (err, rows) => {
        if (err) {
          reject(new Error(`Query Fetch Error: ${err.message}\nSQL: ${sql}`));
        } else {
          resolve(rows as T[]);
        }
      });
    });
  }

  /**
   * Closes the database connection safely.
   */
  public async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();

        return;
      }
      this.db.close((err) => {
        if (err) {
          reject(new Error(`Failed to close database: ${err.message}`));
        } else {
          this.db = null;
          resolve();
        }
      });
    });
  }

  /**
   * Helper to ensure the database is connected before querying.
   */
  private ensureConnection(): void {
    if (!this.db) {
      throw new Error("Database connection is not open. Call connect() first.");
    }
  }
}
