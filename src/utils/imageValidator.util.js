/**
 * Image validation by CONTENT, not by extension.
 *
 * `detectImage` returns a positive identification only when the magic bytes (and
 * enough structure to read the dimensions) match one of the allowed raster
 * formats. Anything else — SVG, HTML, scripts, truncated/empty files, unknown
 * formats — returns null. This is the defense against a file that is named
 * `.png` but is really something dangerous, and against pixel/decompression
 * bombs (via the dimension cap).
 */
import { BULK_IMPORT_LIMITS } from "../constant/bulkImportLimits.js";

const CANONICAL_MIME = {
    png: "image/png",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
};

// Normalise a declared file extension to the canonical detected type.
export const normaliseExtension = (ext) => {
    const lower = String(ext || "").toLowerCase();
    return lower === "jpg" ? "jpeg" : lower;
};

const readU16BE = (buf, off) => (off + 2 <= buf.length ? buf.readUInt16BE(off) : null);
const readU16LE = (buf, off) => (off + 2 <= buf.length ? buf.readUInt16LE(off) : null);
const readU32BE = (buf, off) => (off + 4 <= buf.length ? buf.readUInt32BE(off) : null);
const readU24LE = (buf, off) => (off + 3 <= buf.length ? buf.readUIntLE(off, 3) : null);

const detectPng = (buf) => {
    // 89 50 4E 47 0D 0A 1A 0A, then a length + "IHDR" chunk.
    if (buf.length < 24) return null;
    const sigOk = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
        buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a;
    if (!sigOk) return null;
    if (buf.toString("latin1", 12, 16) !== "IHDR") return null; // structural check
    const width = readU32BE(buf, 16);
    const height = readU32BE(buf, 20);
    if (!width || !height) return null;
    return { type: "png", width, height };
};

const detectGif = (buf) => {
    if (buf.length < 10) return null;
    const header = buf.toString("latin1", 0, 6);
    if (header !== "GIF87a" && header !== "GIF89a") return null;
    const width = readU16LE(buf, 6);
    const height = readU16LE(buf, 8);
    if (!width || !height) return null;
    return { type: "gif", width, height };
};

const detectJpeg = (buf) => {
    // FF D8, then scan frame markers for a Start-Of-Frame with dimensions.
    if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
    let offset = 2;
    while (offset + 4 <= buf.length) {
        if (buf[offset] !== 0xff) return null; // not a valid marker sequence
        const marker = buf[offset + 1];
        // Standalone markers without a length payload.
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
            offset += 2;
            continue;
        }
        const segLen = readU16BE(buf, offset + 2);
        if (segLen === null || segLen < 2) return null;
        // SOF0..SOF15 carry the frame size, excluding DHT(C4), JPG(C8), DAC(CC).
        const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
        if (isSof) {
            const height = readU16BE(buf, offset + 5);
            const width = readU16BE(buf, offset + 7);
            if (!width || !height) return null;
            return { type: "jpeg", width, height };
        }
        offset += 2 + segLen;
    }
    return null;
};

const detectWebp = (buf) => {
    // RIFF....WEBP + a VP8 / VP8L / VP8X chunk.
    if (buf.length < 30) return null;
    if (buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WEBP") return null;
    const fourCC = buf.toString("latin1", 12, 16);

    if (fourCC === "VP8 ") {
        const width = readU16LE(buf, 26);
        const height = readU16LE(buf, 28);
        if (width === null || height === null) return null;
        return { type: "webp", width: (width & 0x3fff), height: (height & 0x3fff) };
    }
    if (fourCC === "VP8L") {
        // data starts at 20; [0]=0x2f signature, then 14+14 bit dimensions.
        if (buf.length < 25 || buf[20] !== 0x2f) return null; // VP8L must start with 0x2f
        const b1 = buf[21], b2 = buf[22], b3 = buf[23], b4 = buf[24];
        const width = 1 + (((b2 & 0x3f) << 8) | b1);
        const height = 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6));
        return { type: "webp", width, height };
    }
    if (fourCC === "VP8X") {
        const width = readU24LE(buf, 24);
        const height = readU24LE(buf, 27);
        if (width === null || height === null) return null;
        return { type: "webp", width: width + 1, height: height + 1 };
    }
    return null;
};

/**
 * Positively identify a raster image buffer.
 * @param {Buffer} buf
 * @returns {{ type: string, mime: string, width: number|null, height: number|null } | null}
 */
export const detectImage = (buf) => {
    if (!Buffer.isBuffer(buf) || buf.length < 10) return null;
    const detected = detectPng(buf) || detectGif(buf) || detectJpeg(buf) || detectWebp(buf);
    if (!detected) return null;
    return { ...detected, mime: CANONICAL_MIME[detected.type] };
};

/**
 * Validate a decoded image buffer against the format/extension/dimension policy.
 * @param {Buffer} buf
 * @param {string} declaredExt - the extension from the referenced filename
 * @returns {{ ok: true, mime: string } | { ok: false, reason: string }}
 */
export const validateImage = (buf, declaredExt) => {
    if (buf.length > BULK_IMPORT_LIMITS.MAX_IMAGE_BYTES) {
        return { ok: false, reason: `image is larger than ${Math.round(BULK_IMPORT_LIMITS.MAX_IMAGE_BYTES / (1024 * 1024))}MB` };
    }

    const detected = detectImage(buf);
    if (!detected) {
        return { ok: false, reason: "file is not a valid PNG, JPG, GIF or WEBP image (SVG and other formats are not allowed)" };
    }

    const wantExt = normaliseExtension(declaredExt);
    if (wantExt && wantExt !== detected.type) {
        return { ok: false, reason: `file is actually a ${detected.type.toUpperCase()} but is named .${declaredExt}` };
    }

    if (detected.width && detected.height) {
        const pixels = detected.width * detected.height;
        if (pixels > BULK_IMPORT_LIMITS.MAX_IMAGE_PIXELS) {
            return { ok: false, reason: `image dimensions are too large (${detected.width}x${detected.height})` };
        }
    }

    return { ok: true, mime: detected.mime };
};
