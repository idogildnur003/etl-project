# Node.js ETL Assignment: Accessibility Code to Queryable Database

## Overview
This project implements a robust ETL (Extract, Transform, Load) pipeline designed to convert unstructured PDF compliance documents into a structured, queryable SQLite database.

The specific use case focuses on **Building Code Accessibility (ADA) Compliance** documents. The pipeline extracts text page-by-page, analyzes it for specific accessibility keywords, identifies section headings, and stores the enriched data for analysis.

## Architecture

The application follows a modular Service-Oriented Architecture managed by an `ETLOrchestrator`:

1.  **Extraction (`PDFExtractor`)**:
    -   Uses `pdf-parse` to reliably extract text and metadata from the source PDF.
    -   Handles page segmentation to ensure data is stored with page-level granularity.

2.  **Transformation (`DataTransformer`)**:
    -   **Cleaning**: Normalizes whitespace and sanitizes raw text.
    -   **Enrichment**: Calculates an `accessibility_keyword_count` for each page to quantify its relevance to ADA compliance.
    -   **Structure**: Identifies Section Headings (e.g., "Section 101.1") using Regex pattern matching.

3.  **Loading (`DataLoader`)**:
    -   Initializes the SQLite schema.
    -   Uses **Transactions** (`BEGIN`, `COMMIT`, `ROLLBACK`) to ensure data integrity.
    -   Populates the `documents` and `page_content` tables.

## Prerequisites

-   **Node.js** (v14+ recommended)
-   **npm**

## Setup & Execution

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run the Pipeline**:
    ```bash
    npm start
    ```

    This command will:
    -   Compile the TypeScript code (via `ts-node`).
    -   Run the ETL process on `FBC-115-163.pdf`.
    -   Execute and display the three demonstration queries in the console.

## Database Schema Design

The schema is normalized to support efficient querying and data integrity.

### 1. `documents` Table
Stores file-level metadata to track processed documents.
-   `id`: Primary Key.
-   `file_name`: Name of the source PDF.
-   `total_pages`: Total page count for validation.
-   `processed_at`: Timestamp of execution.

### 2. `page_content` Table
Stores the actual content and analytical data, optimized for granularity.
-   `id`: Primary Key.
-   `document_id`: Foreign Key linking to `documents`.
-   `page_number`: Essential for citing specific pages in compliance checks.
-   `raw_text`: The full text content of the page.
-   `section_heading`: Extracted heading (e.g., "SECTION 404") for navigation.
-   `accessibility_keyword_count`: A pre-computed integer metric.
    -   *Optimization*: Storing this count allows for O(1) filtering of relevant pages, avoiding expensive regex operations during query time.

## Demonstration Queries

The following SQL queries are executed automatically at the end of the pipeline to verify functionality.

### Query 1: Verification
Confirms metadata loading.
```sql
SELECT file_name, total_pages 
FROM documents 
ORDER BY id DESC 
LIMIT 1;
```

### Query 2: Segmentation
Retrieves text from a specific page (e.g., Page 1) to verify correct segmentation.
```sql
SELECT page_number, substr(raw_text, 1, 100) || '...' AS text_preview 
FROM page_content 
WHERE page_number = ?;
```

### Query 3: Analysis
Identifies pages most relevant to Accessibility Code Compliance based on keyword density.
```sql
SELECT page_number, section_heading, accessibility_keyword_count 
FROM page_content 
WHERE accessibility_keyword_count > ? 
ORDER BY accessibility_keyword_count DESC;
```