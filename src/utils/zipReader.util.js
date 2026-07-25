/**
 * Dependency-free, hardened ZIP reader for the bulk question importer.
 *
 * Design notes (why it is written this way):
 *  - We parse the *central directory* for the authoritative name/method/sizes and
 *    only use the *local file header* to compute where each entry's data starts
 *    (local and central extra-field lengths routinely differ).
 *  - We NEVER trust the declared uncompressed size for allocation. Decompression
 *    is bounded by zlib's `maxOutputLength`, and the caller tracks a running total
 *    of ACTUAL inflated bytes, so a small "deflate bomb" cannot exhaust memory.
 *  - Nothing is ever written to disk, so classic zip-slip (path traversal on
 *    extraction) does not apply; we still sanitise names because they are used to
 *    build S3 keys downstream.
 *  - zip64, encrypted entries and unsupported compression methods are rejected
 *    with a clear ZipError rather than being mis-parsed.
 *
 * Expected (recoverable) problems throw `ZipError`; the service turns those into
 * file-level validation errors instead of a 500.
 */
import zlib from "node:zlib";
import { promisify } from "node:util";

const inflateRawAsync = promisify(zlib.inflateRaw);

export class ZipError extends Error {
    constructor(message) {
        super(message);
        this.name = "ZipError";
    }
}

const SIG_EOCD = 0x06054b50; // End of central directory
const SIG_EOCD64_LOCATOR = 0x07064b50; // Zip64 EOCD locator
const SIG_CENTRAL = 0x02014b50; // Central directory file header
const SIG_LOCAL = 0x04034b50; // Local file header

const MAX_COMMENT = 0xffff;
const U32_MAX = 0xffffffff;
const U16_MAX = 0xffff;

/**
 * Extract a platform-independent, NFC-normalised basename from a zip entry name.
 * Splits on BOTH separators because zips can contain either regardless of OS.
 */
export const getBasename = (name) => {
    const parts = String(name || "").split(/[\\/]/);
    const base = parts[parts.length - 1] || "";
    return base.normalize("NFC");
};

/**
 * Junk entries we always ignore: directories, macOS resource forks, dotfiles
 * (incl. .DS_Store) and Thumbs.db.
 */
export const isJunkEntry = (name) => {
    if (!name) return true;
    if (name.endsWith("/") || name.endsWith("\\")) return true; // directory
    if (name === "__MACOSX" || name.startsWith("__MACOSX/") || name.includes("/__MACOSX/")) return true;
    const base = getBasename(name);
    if (!base) return true;
    if (base.startsWith(".")) return true; // dotfiles including .DS_Store
    if (base.toLowerCase() === "thumbs.db") return true;
    return false;
};

// Decode a filename per general-purpose bit 11 (UTF-8) else best-effort latin1.
const decodeName = (buf, start, end, gpFlag) =>
    buf.toString(gpFlag & 0x0800 ? "utf8" : "latin1", start, end);

/**
 * Locate and validate the End Of Central Directory record.
 * Scans backwards for a signature whose declared comment length lines up exactly
 * with the end of the buffer, which rejects a fake EOCD signature sitting inside
 * a comment or file data.
 */
const findEocd = (buf) => {
    const minPos = Math.max(0, buf.length - 22 - MAX_COMMENT);
    for (let i = buf.length - 22; i >= minPos; i--) {
        if (buf.readUInt32LE(i) !== SIG_EOCD) continue;
        const commentLen = buf.readUInt16LE(i + 20);
        if (i + 22 + commentLen === buf.length) return i;
    }
    throw new ZipError("This does not look like a valid .zip file (end-of-archive record not found).");
};

/**
 * Read + validate the central directory and return usable entry descriptors.
 * @param {Buffer} buf
 * @param {{ maxEntries: number }} opts
 * @returns {Array<{name,basename,method,gpFlag,compSize,uncompSize,localOffset}>}
 */
export const readCentralDirectory = (buf, { maxEntries }) => {
    if (!Buffer.isBuffer(buf) || buf.length < 22) {
        throw new ZipError("The uploaded file is empty or not a valid .zip.");
    }

    const eocd = findEocd(buf);

    // Reject zip64: the locator sits immediately before the EOCD.
    if (eocd >= 20 && buf.readUInt32LE(eocd - 20) === SIG_EOCD64_LOCATOR) {
        throw new ZipError("Zip64 archives are not supported. Please re-create the zip with standard settings.");
    }

    const totalEntries = buf.readUInt16LE(eocd + 10);
    const cdSize = buf.readUInt32LE(eocd + 12);
    const cdOffset = buf.readUInt32LE(eocd + 16);

    if (totalEntries === U16_MAX || cdSize === U32_MAX || cdOffset === U32_MAX) {
        throw new ZipError("Zip64 archives are not supported. Please re-create the zip with standard settings.");
    }
    if (totalEntries > maxEntries) {
        throw new ZipError(`The zip has too many entries (${totalEntries}). The maximum is ${maxEntries}.`);
    }
    if (cdOffset + cdSize > buf.length) {
        throw new ZipError("The zip's central directory is out of bounds (the file may be corrupt or truncated).");
    }

    const entries = [];
    let p = cdOffset;
    const cdEnd = cdOffset + cdSize;

    for (let n = 0; n < totalEntries; n++) {
        if (p + 46 > cdEnd || buf.readUInt32LE(p) !== SIG_CENTRAL) {
            throw new ZipError("The zip's central directory is malformed.");
        }
        const gpFlag = buf.readUInt16LE(p + 8);
        const method = buf.readUInt16LE(p + 10);
        const compSize = buf.readUInt32LE(p + 20);
        const uncompSize = buf.readUInt32LE(p + 24);
        const nameLen = buf.readUInt16LE(p + 28);
        const extraLen = buf.readUInt16LE(p + 30);
        const commentLen = buf.readUInt16LE(p + 32);
        const localOffset = buf.readUInt32LE(p + 42);

        if (p + 46 + nameLen > cdEnd) {
            throw new ZipError("The zip's central directory is malformed (entry name out of bounds).");
        }
        const name = decodeName(buf, p + 46, p + 46 + nameLen, gpFlag);

        entries.push({ name, basename: getBasename(name), gpFlag, method, compSize, uncompSize, localOffset });
        p += 46 + nameLen + extraLen + commentLen;
    }

    if (entries.length !== totalEntries) {
        throw new ZipError("The zip's central directory is inconsistent.");
    }

    return entries;
};

/**
 * Decompress a single entry into a Buffer.
 * Computes the data window from the LOCAL header, rejects encryption / zip64 /
 * unsupported methods, and bounds decompression by `maxOutputLength`.
 *
 * @param {Buffer} buf - the whole zip buffer
 * @param {object} entry - a descriptor from readCentralDirectory
 * @param {number} maxOutputLength - hard ceiling on inflated bytes for this entry
 * @returns {Promise<Buffer>}
 */
export const inflateEntry = async (buf, entry, maxOutputLength) => {
    if (entry.gpFlag & 0x0001) {
        throw new ZipError(`Entry '${entry.name}' is encrypted, which is not supported.`);
    }
    if (entry.method !== 0 && entry.method !== 8) {
        throw new ZipError(`Entry '${entry.name}' uses an unsupported compression method (${entry.method}).`);
    }
    if (entry.compSize === U32_MAX || entry.uncompSize === U32_MAX || entry.localOffset === U32_MAX) {
        throw new ZipError(`Entry '${entry.name}' requires zip64, which is not supported.`);
    }
    if (entry.uncompSize > maxOutputLength) {
        throw new ZipError(`Entry '${entry.name}' is larger than the allowed size.`);
    }

    // Locate the data using the entry's OWN local header lengths.
    const lo = entry.localOffset;
    if (lo + 30 > buf.length || buf.readUInt32LE(lo) !== SIG_LOCAL) {
        throw new ZipError(`Entry '${entry.name}' has a missing or invalid local header.`);
    }
    const localNameLen = buf.readUInt16LE(lo + 26);
    const localExtraLen = buf.readUInt16LE(lo + 28);
    const dataStart = lo + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + entry.compSize;
    if (dataStart > buf.length || dataEnd > buf.length) {
        throw new ZipError(`Entry '${entry.name}' data is out of bounds (the zip may be corrupt).`);
    }

    const raw = buf.subarray(dataStart, dataEnd);

    let out;
    if (entry.method === 0) {
        // Stored: compressed size must equal uncompressed size.
        if (entry.compSize !== entry.uncompSize) {
            throw new ZipError(`Entry '${entry.name}' is inconsistent (stored size mismatch).`);
        }
        out = Buffer.from(raw);
    } else {
        try {
            out = await inflateRawAsync(raw, { maxOutputLength });
        } catch (error) {
            // ERR_BUFFER_TOO_LARGE (bomb) or corrupt stream both land here.
            throw new ZipError(`Entry '${entry.name}' could not be decompressed (it may be too large or corrupt).`);
        }
    }

    if (out.length !== entry.uncompSize) {
        throw new ZipError(`Entry '${entry.name}' failed its integrity check (size mismatch).`);
    }

    return out;
};
