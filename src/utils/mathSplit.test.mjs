/**
 * Regression tests for splitMultiValue() math-awareness.
 *
 * The CSV importer uses '|' to separate multiple values (topics, answers,
 * correct options). '|' is also valid LaTeX (absolute value / norms), so the
 * splitter must not tear a math span apart. These tests lock both behaviours.
 *
 * Run with:  node src/utils/mathSplit.test.mjs
 */
import { splitMultiValue } from "./questionCsvValidator.util.js";

let passed = 0;
const failures = [];
const ok = (cond, msg) => { if (cond) passed++; else failures.push(msg); };
const eq = (actual, expected, msg) =>
    ok(JSON.stringify(actual) === JSON.stringify(expected), `${msg} — got ${JSON.stringify(actual)}`);

// ── backward compatible: plain pipe-separated values still split ─────────────
eq(splitMultiValue("a|b|c"), ["a", "b", "c"], "plain values split on |");
eq(splitMultiValue("Addition | Fractions"), ["Addition", "Fractions"], "topics trimmed + split");
eq(splitMultiValue("1|3"), ["1", "3"], "correct_options split");
eq(splitMultiValue(""), [], "empty -> []");
eq(splitMultiValue("  a  ||  b  "), ["a", "b"], "blank segments dropped");

// ── math-aware: '|' inside a math span is literal, not a separator ───────────
eq(splitMultiValue("\\(|x| = 5\\)"), ["\\(|x| = 5\\)"], "abs value stays a single value");
eq(splitMultiValue("\\[|A| \\ge 0\\]"), ["\\[|A| \\ge 0\\]"], "block-math abs value stays single");

// ── real separators BETWEEN math spans still split ───────────────────────────
eq(splitMultiValue("\\(|x|\\)|\\(|y|\\)"), ["\\(|x|\\)", "\\(|y|\\)"], "separator between two math values splits");
eq(
    splitMultiValue("\\(\\frac{1}{2}\\)|\\(\\frac{3}{4}\\)"),
    ["\\(\\frac{1}{2}\\)", "\\(\\frac{3}{4}\\)"],
    "two fractions split"
);
eq(
    splitMultiValue("half is \\(\\frac{1}{2}\\)|quarter is \\(\\frac{1}{4}\\)"),
    ["half is \\(\\frac{1}{2}\\)", "quarter is \\(\\frac{1}{4}\\)"],
    "prose + math on each side of separator"
);

console.log(`\nsplitMultiValue: ${passed} passed, ${failures.length} failed`);
if (failures.length) {
    failures.forEach((f) => console.error("  ✗ " + f));
    process.exit(1);
}
