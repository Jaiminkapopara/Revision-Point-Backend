/**
 * Self-contained regression tests for the bulk-import pipeline.
 *
 * No test framework and no external fixtures: it builds a real PNG and a real
 * (store-method) zip in memory, then exercises the zip reader, image validator
 * and CSV validator together — the same way the service does.
 *
 * Run with:  node src/utils/bulkImport.test.mjs
 */
import zlib from "node:zlib";
import assert from "node:assert";
import { readCentralDirectory, inflateEntry, isJunkEntry, getBasename, ZipError } from "./zipReader.util.js";
import { detectImage, validateImage } from "./imageValidator.util.js";
import { parseCsvToObjects } from "./csvParser.util.js";
import { validateQuestionCsv, validateHeaders, TEMPLATE_HEADERS, REQUIRED_HEADERS } from "./questionCsvValidator.util.js";

let passed = 0;
const failures = [];
const ok = (cond, msg) => { if (cond) passed++; else failures.push(msg); };

// ── helpers ──────────────────────────────────────────────────────────────────
const pngChunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, "latin1");
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(Buffer.concat([t, data])) >>> 0, 0);
    return Buffer.concat([len, t, data, crc]);
};
const makePng = (w, h, [r, g, b]) => {
    const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
    const row = Buffer.alloc(1 + w * 3);
    for (let x = 0; x < w; x++) { row[1 + x * 3] = r; row[1 + x * 3 + 1] = g; row[1 + x * 3 + 2] = b; }
    const raw = Buffer.concat(Array.from({ length: h }, () => row));
    return Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", zlib.deflateSync(raw)), pngChunk("IEND", Buffer.alloc(0))]);
};
// Minimal STORE-method zip writer.
const buildZip = (files) => {
    const locals = [], centrals = [];
    let offset = 0;
    for (const f of files) {
        const name = Buffer.from(f.name, "utf8");
        const crc = zlib.crc32(f.data) >>> 0;
        const lh = Buffer.alloc(30);
        lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt32LE(crc, 14);
        lh.writeUInt32LE(f.data.length, 18); lh.writeUInt32LE(f.data.length, 22); lh.writeUInt16LE(name.length, 26);
        const localRec = Buffer.concat([lh, name, f.data]);
        const ch = Buffer.alloc(46);
        ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt32LE(crc, 16);
        ch.writeUInt32LE(f.data.length, 20); ch.writeUInt32LE(f.data.length, 24); ch.writeUInt16LE(name.length, 28);
        ch.writeUInt32LE(offset, 42);
        centrals.push(Buffer.concat([ch, name]));
        locals.push(localRec); offset += localRec.length;
    }
    const cd = Buffer.concat(centrals), localsBuf = Buffer.concat(locals);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(files.length, 8); eocd.writeUInt16LE(files.length, 10);
    eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(localsBuf.length, 16);
    return Buffer.concat([localsBuf, cd, eocd]);
};
const cell = (v) => { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csvFrom = (rows, headers = TEMPLATE_HEADERS) =>
    [headers.join(","), ...rows.map((o) => headers.map((h) => cell(o[h] ?? "")).join(","))].join("\r\n");
const topicMap = new Map([["addition", "t1"], ["fractions", "t2"], ["geography", "t3"]]);

// ── zip reader ───────────────────────────────────────────────────────────────
const png = makePng(48, 48, [10, 20, 30]);
const zip = buildZip([
    { name: "questions.csv", data: Buffer.from("question_type\nmcq\n") },
    { name: "images/pic.png", data: png },
    { name: "__MACOSX/._pic.png", data: Buffer.from("junk") },
]);
const entries = readCentralDirectory(zip, { maxEntries: 100 });
ok(entries.length === 3, "reads all central-dir entries");
const usable = entries.filter((e) => !isJunkEntry(e.name));
ok(usable.length === 2, "junk (__MACOSX) filtered out");
ok(getBasename("images/pic.png") === "pic.png" && getBasename("a\\b\\c.png") === "c.png", "basename handles / and \\");
const pngOut = await inflateEntry(zip, entries.find((e) => e.name.endsWith("pic.png")), 1 << 20);
ok(Buffer.compare(pngOut, png) === 0, "store-method entry round-trips byte-identical");
await assert.rejects(() => inflateEntry(zip, entries.find((e) => e.name === "questions.csv"), 3), (e) => e instanceof ZipError, "oversized entry rejected");
try { readCentralDirectory(Buffer.from("garbage"), { maxEntries: 100 }); ok(false, "garbage should throw"); } catch (e) { ok(e instanceof ZipError, "garbage -> ZipError"); }

// ── image validator ──────────────────────────────────────────────────────────
ok(detectImage(png)?.type === "png", "detects PNG");
const gif = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
ok(detectImage(gif)?.type === "gif", "detects GIF");
ok(detectImage(Buffer.from("<svg></svg>")) === null, "rejects SVG");
ok(validateImage(png, "jpg").ok === false, "rejects extension/content mismatch");
ok(validateImage(png, "png").ok === true, "accepts matching png");
const bomb = Buffer.from(png); bomb.writeUInt32BE(60000, 16); bomb.writeUInt32BE(60000, 20);
ok(validateImage(bomb, "png").ok === false, "rejects pixel bomb");
// A "webp" with a valid RIFF/WEBP/VP8L container header but no 0x2f signature must
// NOT be accepted with null dimensions (it would bypass the pixel cap).
const badWebp = Buffer.alloc(30); badWebp.write("RIFF", 0, "latin1"); badWebp.write("WEBP", 8, "latin1"); badWebp.write("VP8L", 12, "latin1");
ok(detectImage(badWebp) === null, "rejects malformed VP8L webp (missing 0x2f)");
const goodWebp = Buffer.from(badWebp); goodWebp[20] = 0x2f;
ok(detectImage(goodWebp)?.type === "webp" && detectImage(goodWebp).width >= 1 && detectImage(goodWebp).height >= 1, "accepts valid VP8L webp with parsed dimensions");

// ── CSV validator (image columns, XOR, combined slots) ───────────────────────
const idx = new Map([["pic.png", { basename: "pic.png" }], ["opt.png", { basename: "opt.png" }]]);
const run = (rowObj, opts) => validateQuestionCsv(parseCsvToObjects(csvFrom([rowObj])), topicMap, opts);

let r = run({ question_type: "mcq", question_image: "pic.png", marks: 1, topics: "Addition", option_1: "A", option_2_image: "opt.png", correct_options: "2" }, { imageIndex: idx });
ok(r.errors.length === 0 && r.questions[0].options[1].image_ref === "opt.png" && r.questions[0].options[1].is_correct === true, "image MCQ with correct image option validates");

ok(run({ question_type: "mcq", question_text: "Q", question_image: "pic.png", marks: 1, topics: "Addition", option_1: "a", option_2: "b", correct_options: "1" }, { imageIndex: idx }).errors.some((e) => /not both/i.test(e.message)), "question text+image rejected");
ok(run({ question_type: "mcq", question_image: "missing.png", marks: 1, topics: "Addition", option_1: "a", option_2: "b", correct_options: "1" }, { imageIndex: idx }).errors.some((e) => /not found in the zip/i.test(e.message)), "missing image ref rejected");
ok(run({ question_type: "mcq", question_image: "pic.png", marks: 1, topics: "Addition", option_1: "a", option_2: "b", correct_options: "1" }, { imageIndex: null }).errors.some((e) => /require a \.zip/i.test(e.message)), "plain-csv image column rejected");
ok(run({ question_type: "mcq", question_text: "Q", marks: 1, topics: "Addition", option_1: "x", option_1_image: "pic.png", option_2: "y", correct_options: "1" }, { imageIndex: idx }).errors.some((e) => /not both/i.test(e.message)), "option text+image rejected");

// ── backward compatibility: original 16-column text-only CSV ─────────────────
const legacy = csvFrom([{ question_type: "mcq", question_text: "2+2?", difficulty_level: "easy", marks: 1, time_limit: 10, topics: "Addition", option_1: "3", option_2: "4", correct_options: "2", hint: "add" }], REQUIRED_HEADERS);
const legacyParsed = parseCsvToObjects(legacy);
ok(validateHeaders(legacyParsed.headers).length === 0, "legacy 16-column headers still accepted");
ok(validateQuestionCsv(legacyParsed, topicMap, { imageIndex: null }).questions.length === 1, "legacy text-only CSV still imports");

// ── report ───────────────────────────────────────────────────────────────────
if (failures.length) {
    console.error(`\n${failures.length} FAILED:`);
    failures.forEach((f) => console.error("  ✗", f));
    console.error(`\n${passed} passed, ${failures.length} failed`);
    process.exit(1);
}
console.log(`\n✓ all ${passed} bulk-import checks passed`);
