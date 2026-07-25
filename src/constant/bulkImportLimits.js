/**
 * One coherent, documented set of limits for the bulk question importer.
 *
 * These are intentionally in a single place so the CSV/ZIP validation, the
 * multer upload cap and the downloadable template all agree, and so the numbers
 * can be tuned without hunting through the codebase. The frontend mirrors
 * MAX_UPLOAD_BYTES via its own constant (kept in sync manually).
 */
export const BULK_IMPORT_LIMITS = {
    // Hard cap on the uploaded file (zip or csv) enforced by multer.
    MAX_UPLOAD_BYTES: 50 * 1024 * 1024, // 50 MB

    // Max question rows (data rows, excluding the header) in one import.
    MAX_QUESTIONS: 500,

    // DoS backstop: reject archives that declare more than this many entries
    // before we iterate the central directory.
    MAX_ZIP_ENTRIES: 2000,

    // Running total of ACTUAL inflated bytes across every image we decompress.
    // Enforced during decompression (never trusting the zip's declared sizes).
    MAX_TOTAL_UNCOMPRESSED_BYTES: 200 * 1024 * 1024, // 200 MB

    // Per-image inflated-size ceiling (also passed to zlib maxOutputLength so a
    // deflate bomb throws instead of over-allocating).
    MAX_IMAGE_BYTES: 5 * 1024 * 1024, // 5 MB

    // Ceiling for the CSV itself once inflated from the zip.
    MAX_CSV_BYTES: 20 * 1024 * 1024, // 20 MB

    // Reject absurd pixel dimensions (decompression/pixel bomb defense).
    MAX_IMAGE_PIXELS: 25_000_000, // ~25 megapixels

    // Only these raster formats are accepted (positive magic-byte match required).
    ALLOWED_IMAGE_EXTENSIONS: ["png", "jpg", "jpeg", "gif", "webp"],

    // Keeps the final S3 key comfortably under the VARCHAR(255) DB column.
    MAX_IMAGE_BASENAME_LENGTH: 120,
};
