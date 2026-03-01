export const QUERIES = {
  DEMO: {
    VERIFICATION: `SELECT file_name, total_pages FROM documents ORDER BY id DESC LIMIT 1;`,
    SEGMENTATION: `
      SELECT page_number, substr(raw_text, 1, 100) || '...' AS text_preview 
      FROM page_content 
      WHERE page_number = ?;
    `,
    ANALYSIS: `
      SELECT page_number, section_heading, accessibility_keyword_count 
      FROM page_content 
      WHERE accessibility_keyword_count > ? 
      ORDER BY accessibility_keyword_count DESC;
    `,
  },
};