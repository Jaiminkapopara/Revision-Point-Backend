/**
 * Minimal, dependency-free CSV parser (RFC 4180 compliant enough for our needs).
 *
 * Handles:
 *  - Quoted fields containing commas, newlines and escaped quotes ("")
 *  - Windows (CRLF) and Unix (LF) line endings
 *  - A leading UTF-8 BOM
 *  - Blank lines (skipped)
 *
 * It tracks the original 1-based line number of every record so validation
 * errors can point the admin at the exact row in their spreadsheet.
 */

/**
 * Parse raw CSV text into an array of records.
 * @param {string} input
 * @returns {Array<{ line: number, cells: string[] }>}
 */
export const parseCsvRecords = (input) => {
    let text = String(input ?? "");

    // Strip a leading UTF-8 BOM if present.
    if (text.charCodeAt(0) === 0xfeff) {
        text = text.slice(1);
    }

    const records = [];
    let cells = [];
    let field = "";
    let inQuotes = false;
    let line = 1;
    let recordStartLine = 1;

    const endField = () => {
        cells.push(field);
        field = "";
    };

    const endRecord = () => {
        endField();
        records.push({ line: recordStartLine, cells });
        cells = [];
    };

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (inQuotes) {
            if (char === '"') {
                // Escaped quote ("") -> literal quote, otherwise close the quote.
                if (text[i + 1] === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                if (char === "\n") line++;
                field += char;
            }
            continue;
        }

        if (char === '"') {
            inQuotes = true;
            continue;
        }
        if (char === ",") {
            endField();
            continue;
        }
        if (char === "\r") {
            continue;
        }
        if (char === "\n") {
            // Only emit a record if the line had any content (skip blank lines).
            if (cells.length > 0 || field.length > 0) {
                endRecord();
            }
            line++;
            recordStartLine = line;
            continue;
        }

        field += char;
    }

    // Flush the final record (file may not end with a newline).
    if (cells.length > 0 || field.length > 0) {
        endRecord();
    }

    return records;
};

/**
 * Parse CSV text into a header list plus an array of row objects.
 * The first non-empty record is treated as the header row.
 *
 * Headers are trimmed and lower-cased so the format check is forgiving about
 * casing/whitespace, while cell values keep their original text (trimmed).
 *
 * @param {string} input
 * @returns {{ headers: string[], rows: Array<{ line: number, values: Record<string, string> }> }}
 */
export const parseCsvToObjects = (input) => {
    const records = parseCsvRecords(input);

    if (records.length === 0) {
        return { headers: [], rows: [] };
    }

    const headers = records[0].cells.map((header) => header.trim().toLowerCase());

    const rows = [];
    for (let r = 1; r < records.length; r++) {
        const record = records[r];
        const values = {};
        for (let c = 0; c < headers.length; c++) {
            values[headers[c]] = (record.cells[c] ?? "").trim();
        }
        rows.push({ line: record.line, values });
    }

    return { headers, rows };
};
