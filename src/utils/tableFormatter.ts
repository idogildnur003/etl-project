type Row = Record<string, any>;

interface TableFormatConfig {
  // The property from the data row to use as the table's index/key.
  rowKey: string;
  // An optional prefix to add to the row key (e.g., "Page ").
  rowKeyPrefix?: string;
  // A mapping of the desired output column name to the input data property.
  columns: Record<string, string>;
  // A fallback value for columns that might be null or undefined.
  fallbackValue?: string;
}

/**
 * Formats an array of objects into a structure suitable for console.table,
 * using a specific property as the row key.
 * @param data The array of raw data objects from a query.
 * @param config The configuration for formatting the table.
 * @returns An object formatted for console.table.
 */
export function formatTable(data: Row[], config: TableFormatConfig): Record<string, Row> {
  return data.reduce((acc: Record<string, Row>, row: Row) => {
    const key = `${config.rowKeyPrefix || ""}${row[config.rowKey]}`;
    acc[key] = {};
    for (const colName in config.columns) {
      const dataKey = config.columns[colName];
      acc[key][colName] = row[dataKey] ?? (config.fallbackValue || "N/A");
    }
    return acc;
  }, {});
}