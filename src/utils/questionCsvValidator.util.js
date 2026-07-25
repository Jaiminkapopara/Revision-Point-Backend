/**
 * Pure (no DB / no I/O) validation for the bulk-question CSV format.
 *
 * The service parses the CSV, builds a topic-name -> id map and (for zip uploads)
 * an image index (basename -> zip entry), then hands them here. Keeping this
 * dependency-free makes the whole format contract unit-testable.
 *
 * Image support: image columns are OPTIONAL. A text-only CSV (the original 16
 * columns) still validates unchanged. When image columns are present each cell
 * holds an image FILENAME that must exist in the uploaded zip. Actual image
 * bytes (magic bytes, size, dimensions) are checked by the service; here we only
 * validate that the reference is well-formed and present.
 *
 * Every error carries { scope: 'file' | 'row', row, message } and, where useful,
 * { column, filename } so the UI can group and explain them.
 */
import { BULK_IMPORT_LIMITS } from "../constant/bulkImportLimits.js";

// The original required columns (a text-only CSV needs exactly these).
export const REQUIRED_HEADERS = [
    "question_type",
    "question_text",
    "difficulty_level",
    "marks",
    "time_limit",
    "topics",
    "option_1",
    "option_2",
    "option_3",
    "option_4",
    "option_5",
    "option_6",
    "correct_options",
    "answers",
    "solution_text",
    "hint",
];

// Optional image columns (only meaningful for zip uploads).
export const OPTIONAL_IMAGE_HEADERS = [
    "question_image",
    "option_1_image",
    "option_2_image",
    "option_3_image",
    "option_4_image",
    "option_5_image",
    "option_6_image",
    "solution_image",
];

// Full column list, in the order used by the downloadable template.
export const TEMPLATE_HEADERS = [
    "question_type",
    "question_text",
    "question_image",
    "difficulty_level",
    "marks",
    "time_limit",
    "topics",
    "option_1",
    "option_1_image",
    "option_2",
    "option_2_image",
    "option_3",
    "option_3_image",
    "option_4",
    "option_4_image",
    "option_5",
    "option_5_image",
    "option_6",
    "option_6_image",
    "correct_options",
    "answers",
    "solution_text",
    "solution_image",
    "hint",
];

const ALL_HEADERS = [...REQUIRED_HEADERS, ...OPTIONAL_IMAGE_HEADERS];

const OPTION_TEXT_COLUMNS = ["option_1", "option_2", "option_3", "option_4", "option_5", "option_6"];
const OPTION_IMAGE_COLUMNS = ["option_1_image", "option_2_image", "option_3_image", "option_4_image", "option_5_image", "option_6_image"];
const VALID_QUESTION_TYPES = ["mcq", "fill_in_blank"];
const VALID_DIFFICULTY_LEVELS = ["easy", "moderate", "hard"];
const MULTI_VALUE_SEPARATOR = "|";
const MAX_TEXT_LENGTH = 255;
const ALLOWED_IMAGE_EXTENSIONS = BULK_IMPORT_LIMITS.ALLOWED_IMAGE_EXTENSIONS;

// Split on the multi-value separator '|', but treat any '|' inside a math span
// (\( ... \) or \[ ... \]) as literal. '|' is valid LaTeX (absolute value /
// norms, e.g. \(|x| = 5\)), so without this an answer like "\(|x|\)" would be
// wrongly torn into separate values. Non-math strings (topics, option numbers,
// plain answers) are unaffected — they contain no delimiters to skip over.
export const splitMultiValue = (value) => {
    const str = String(value || "");
    const parts = [];
    let buffer = "";
    let mathClose = null; // closing delimiter we're waiting for, or null when outside math

    for (let i = 0; i < str.length; i++) {
        const pair = str.slice(i, i + 2);

        if (!mathClose && (pair === "\\(" || pair === "\\[")) {
            mathClose = pair === "\\(" ? "\\)" : "\\]";
            buffer += pair;
            i++; // consumed both delimiter chars
            continue;
        }
        if (mathClose && pair === mathClose) {
            mathClose = null;
            buffer += pair;
            i++;
            continue;
        }

        const ch = str[i];
        if (ch === MULTI_VALUE_SEPARATOR && !mathClose) {
            parts.push(buffer);
            buffer = "";
            continue;
        }
        buffer += ch;
    }
    parts.push(buffer);

    return parts.map((part) => part.trim()).filter((part) => part.length > 0);
};

// Basename of an admin-typed reference (they may include a folder path).
const basenameOf = (value) => {
    const parts = String(value || "").split(/[\\/]/);
    return (parts[parts.length - 1] || "").trim().normalize("NFC");
};

const extensionOf = (name) => {
    const dot = name.lastIndexOf(".");
    return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
};

export const validateHeaders = (headers) => {
    const errors = [];
    const seen = new Set();
    const duplicates = new Set();

    headers.forEach((header) => {
        if (!header) return;
        if (seen.has(header)) duplicates.add(header);
        seen.add(header);
    });

    // Only the original columns are required; image columns are optional.
    const missing = REQUIRED_HEADERS.filter((header) => !seen.has(header));
    const unexpected = headers.filter((header) => header && !ALL_HEADERS.includes(header));

    if (missing.length) {
        errors.push({ scope: "file", row: null, message: `Missing required column(s): ${missing.join(", ")}.` });
    }
    if (unexpected.length) {
        errors.push({ scope: "file", row: null, message: `Unexpected column(s): ${unexpected.join(", ")}. Please use the template exactly.` });
    }
    if (duplicates.size) {
        errors.push({ scope: "file", row: null, message: `Duplicate column(s): ${[...duplicates].join(", ")}.` });
    }

    return errors;
};

/**
 * Validate a single CSV data row.
 * @param {{line:number, values:Record<string,string>}} row
 * @param {Map<string,string>} topicMap - lowercased topic name -> id
 * @param {{ paperType?: string|null, imageIndex?: Map<string, {basename:string}>|null }} [validationOptions]
 * @returns {{ question: object|null, rowErrors: object[] }}
 */
export const validateRow = (row, topicMap, validationOptions = {}) => {
    const { paperType = null, imageIndex = null } = validationOptions;
    const values = row.values;
    const rowNumber = row.line;
    const rowErrors = [];
    const imageRefs = [];
    const hasZip = imageIndex instanceof Map;

    const addError = (message, extra = {}) => rowErrors.push({ scope: "row", row: rowNumber, message, ...extra });

    // Resolve an image column cell to a canonical zip basename (or null).
    const resolveImage = (column, slot) => {
        const raw = (values[column] || "").trim();
        if (!raw) return null;
        if (!hasZip) {
            addError(`Column '${column}' has an image, but images require a .zip upload (a plain .csv cannot contain images).`, { column, filename: raw });
            return null;
        }
        const base = basenameOf(raw);
        const ext = extensionOf(base);
        if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
            addError(`Column '${column}' image '${raw}' must be one of: ${ALLOWED_IMAGE_EXTENSIONS.join(", ")}.`, { column, filename: raw });
            return null;
        }
        const entry = imageIndex.get(base.toLowerCase());
        if (!entry) {
            addError(`Column '${column}' references image '${raw}', which was not found in the zip.`, { column, filename: raw });
            return null;
        }
        imageRefs.push({ basename: entry.basename, column, slot });
        return entry.basename;
    };

    const questionType = (values.question_type || "").toLowerCase();
    const questionText = (values.question_text || "").trim();
    const questionImageRaw = (values.question_image || "").trim();
    let difficulty = (values.difficulty_level || "").toLowerCase();
    const marksRaw = (values.marks || "").trim();
    const timeLimitRaw = (values.time_limit || "").trim();
    const correctRaw = values.correct_options || "";
    const answersRaw = values.answers || "";
    const solutionText = (values.solution_text || "").trim();
    const hint = (values.hint || "").trim();

    // question_type
    if (!questionType) {
        addError("Column 'question_type' is required (mcq or fill_in_blank).", { column: "question_type" });
    } else if (!VALID_QUESTION_TYPES.includes(questionType)) {
        addError(`Column 'question_type' must be 'mcq' or 'fill_in_blank' (got '${values.question_type}').`, { column: "question_type" });
    }

    // question: exactly one of text / image.
    const questionImageRef = resolveImage("question_image", "question");
    if (questionText && questionImageRaw) {
        addError("Provide either 'question_text' or 'question_image', not both.");
    } else if (!questionText && !questionImageRaw) {
        addError("Each question needs 'question_text' or 'question_image'.");
    } else if (questionText && questionText.length > MAX_TEXT_LENGTH) {
        addError(`Column 'question_text' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${questionText.length}).`, { column: "question_text" });
    }

    // difficulty_level (optional, defaults to moderate)
    if (!difficulty) {
        difficulty = "moderate";
    } else if (!VALID_DIFFICULTY_LEVELS.includes(difficulty)) {
        addError(`Column 'difficulty_level' must be easy, moderate or hard (got '${values.difficulty_level}').`, { column: "difficulty_level" });
    }

    // marks (required, whole number >= 1)
    let marks = null;
    if (!marksRaw) {
        addError("Column 'marks' is required.", { column: "marks" });
    } else if (!/^\d+$/.test(marksRaw) || parseInt(marksRaw, 10) < 1) {
        addError(`Column 'marks' must be a whole number of 1 or more (got '${marksRaw}').`, { column: "marks" });
    } else {
        marks = parseInt(marksRaw, 10);
    }

    // time_limit (optional)
    let timeLimit = null;
    if (timeLimitRaw) {
        if (!/^\d+$/.test(timeLimitRaw)) {
            addError(`Column 'time_limit' must be a whole number of seconds (got '${timeLimitRaw}').`, { column: "time_limit" });
        } else {
            timeLimit = parseInt(timeLimitRaw, 10);
        }
    }

    // topics (required, at least one, each must already exist)
    const topicNames = splitMultiValue(values.topics);
    const topicIds = [];
    if (topicNames.length === 0) {
        addError("Column 'topics' is required (one or more existing topic names separated by '|').", { column: "topics" });
    } else {
        topicNames.forEach((name) => {
            const topicId = topicMap.get(name.toLowerCase());
            if (!topicId) {
                addError(`Unknown topic '${name}' in 'topics'. Create it under the Topics tab first, or fix the spelling.`, { column: "topics" });
            } else {
                topicIds.push(topicId);
            }
        });
    }

    const options = [];
    const answers = [];
    let solutionImageRef = null;

    if (questionType === "mcq") {
        if (answersRaw) {
            addError("Column 'answers' must be empty for an mcq question.", { column: "answers" });
        }

        const filledOptions = [];
        for (let i = 0; i < 6; i++) {
            const position = i + 1;
            const text = (values[OPTION_TEXT_COLUMNS[i]] || "").trim();
            const imageRaw = (values[OPTION_IMAGE_COLUMNS[i]] || "").trim();
            const hasText = text.length > 0;
            const hasImage = imageRaw.length > 0;

            if (hasText && hasImage) {
                addError(`Option ${position}: provide either '${OPTION_TEXT_COLUMNS[i]}' or '${OPTION_IMAGE_COLUMNS[i]}', not both.`);
            }
            if (hasText && text.length > MAX_TEXT_LENGTH) {
                addError(`Column '${OPTION_TEXT_COLUMNS[i]}' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${text.length}).`, { column: OPTION_TEXT_COLUMNS[i] });
            }
            const imageRef = hasImage ? resolveImage(OPTION_IMAGE_COLUMNS[i], `option-${position}`) : null;

            if (hasText || hasImage) {
                filledOptions.push({ position, text: hasText ? text : null, image_ref: imageRef });
            }
        }

        if (filledOptions.length < 2) {
            addError("An mcq question needs at least 2 options (use option_1..option_6 and/or option_1_image..option_6_image).");
        }

        const correctTokens = splitMultiValue(correctRaw);
        const correctPositions = new Set();
        if (correctTokens.length === 0) {
            addError("Column 'correct_options' is required for mcq (e.g. 1 or 1|3, referring to option slots 1-6).", { column: "correct_options" });
        } else {
            correctTokens.forEach((token) => {
                if (!/^\d+$/.test(token)) {
                    addError(`Column 'correct_options' must contain option numbers 1-6 (got '${token}').`, { column: "correct_options" });
                    return;
                }
                const position = parseInt(token, 10);
                if (position < 1 || position > 6) {
                    addError(`Column 'correct_options' value '${position}' is out of range (use 1-6).`, { column: "correct_options" });
                    return;
                }
                if (!filledOptions.some((option) => option.position === position)) {
                    addError(`Column 'correct_options' points to option slot ${position}, but that option is empty.`, { column: "correct_options" });
                    return;
                }
                correctPositions.add(position);
            });
        }

        filledOptions.forEach((option) => {
            options.push({ text: option.text, image_ref: option.image_ref, is_correct: correctPositions.has(option.position) });
        });
    } else if (questionType === "fill_in_blank") {
        const hasOptionText = OPTION_TEXT_COLUMNS.some((column) => (values[column] || "").trim().length > 0);
        const hasOptionImage = OPTION_IMAGE_COLUMNS.some((column) => (values[column] || "").trim().length > 0);
        if (hasOptionText || hasOptionImage) {
            addError("Option columns (option_1..option_6 and their _image variants) must be empty for a fill_in_blank question.");
        }
        if (correctRaw) {
            addError("Column 'correct_options' must be empty for a fill_in_blank question.", { column: "correct_options" });
        }

        const answerTexts = splitMultiValue(answersRaw);
        if (answerTexts.length === 0) {
            addError("Column 'answers' is required for fill_in_blank (one or more answers separated by '|').", { column: "answers" });
        }
        if (paperType && paperType !== "past_paper" && answerTexts.length > 1) {
            addError("This paper type allows only 1 answer per fill_in_blank question (only past papers allow multiple blanks).", { column: "answers" });
        }
        answerTexts.forEach((text, index) => {
            if (text.length > MAX_TEXT_LENGTH) {
                addError(`An answer in 'answers' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${text.length}).`, { column: "answers" });
            }
            answers.push({ answer_text: text, sequence_number: index + 1 });
        });
    }

    // solution: text and/or image, both optional.
    solutionImageRef = resolveImage("solution_image", "solution");
    if (solutionText && solutionText.length > MAX_TEXT_LENGTH) {
        addError(`Column 'solution_text' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${solutionText.length}).`, { column: "solution_text" });
    }

    // hint (optional)
    if (hint && hint.length > MAX_TEXT_LENGTH) {
        addError(`Column 'hint' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${hint.length}).`, { column: "hint" });
    }

    if (rowErrors.length) {
        return { question: null, rowErrors };
    }

    return {
        question: {
            row: rowNumber,
            question_text: questionText || null,
            question_image_ref: questionImageRef,
            question_type: questionType,
            difficulty_level: difficulty,
            time_limit: timeLimit,
            marks,
            status: "active",
            topic_ids: topicIds,
            options,
            answers,
            solution_text: solutionText || null,
            solution_image_ref: solutionImageRef,
            hint: hint || null,
            imageRefs,
        },
        rowErrors,
    };
};

/**
 * Validate a parsed CSV against the question format.
 * @param {{ headers:string[], rows:Array<{line:number, values:Record<string,string>}> }} parsed
 * @param {Map<string,string>} topicMap
 * @param {{ paperType?:string|null, imageIndex?:Map<string,{basename:string}>|null }} [options]
 * @returns {{ questions: object[], errors: object[] }}
 */
export const validateQuestionCsv = (parsed, topicMap, options = {}) => {
    const { headers, rows } = parsed;

    const headerErrors = validateHeaders(headers);
    if (headerErrors.length) {
        return { questions: [], errors: headerErrors };
    }

    const errors = [];
    const questions = [];
    rows.forEach((row) => {
        const { question, rowErrors } = validateRow(row, topicMap, options);
        if (rowErrors.length) {
            errors.push(...rowErrors);
        } else {
            questions.push(question);
        }
    });

    return { questions, errors };
};
