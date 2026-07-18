/**
 * Pure (no DB / no I/O) validation for the bulk-question CSV format.
 *
 * The service layer parses the CSV and builds a topic-name -> topic-id map,
 * then hands both to `validateQuestionCsv`. Keeping this dependency-free makes
 * the whole format contract unit-testable.
 */

// The exact columns a bulk-upload CSV must contain (order does not matter).
export const CSV_HEADERS = [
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

const OPTION_COLUMNS = ["option_1", "option_2", "option_3", "option_4", "option_5", "option_6"];
const VALID_QUESTION_TYPES = ["mcq", "fill_in_blank"];
const VALID_DIFFICULTY_LEVELS = ["easy", "moderate", "hard"];
const MULTI_VALUE_SEPARATOR = "|";
const MAX_TEXT_LENGTH = 255; // matches VARCHAR(255) columns in the schema

// Split a "a | b | c" cell into a clean, non-empty array of trimmed values.
const splitMultiValue = (value) =>
    String(value || "")
        .split(MULTI_VALUE_SEPARATOR)
        .map((part) => part.trim())
        .filter((part) => part.length > 0);

export const validateHeaders = (headers) => {
    const errors = [];
    const seen = new Set();
    const duplicates = new Set();

    headers.forEach((header) => {
        if (!header) return;
        if (seen.has(header)) duplicates.add(header);
        seen.add(header);
    });

    const missing = CSV_HEADERS.filter((header) => !seen.has(header));
    const unexpected = headers.filter((header) => header && !CSV_HEADERS.includes(header));

    if (missing.length) {
        errors.push({ row: null, message: `Missing required column(s): ${missing.join(", ")}.` });
    }
    if (unexpected.length) {
        errors.push({ row: null, message: `Unexpected column(s): ${unexpected.join(", ")}. Please use the template exactly.` });
    }
    if (duplicates.size) {
        errors.push({ row: null, message: `Duplicate column(s): ${[...duplicates].join(", ")}.` });
    }

    return errors;
};

// Validate a single CSV data row. Returns { question, rowErrors }.
// `question` is null whenever rowErrors is non-empty.
// `options.paperType` (when known) mirrors the manual form rule: only
// `past_paper` papers may have more than one blank per fill-in-blank question.
export const validateRow = (row, topicMap, validationOptions = {}) => {
    const { paperType = null } = validationOptions;
    const values = row.values;
    const rowNumber = row.line;
    const rowErrors = [];
    const addError = (message) => rowErrors.push({ row: rowNumber, message });

    const questionType = (values.question_type || "").toLowerCase();
    const questionText = values.question_text || "";
    let difficulty = (values.difficulty_level || "").toLowerCase();
    const marksRaw = values.marks || "";
    const timeLimitRaw = values.time_limit || "";
    const correctRaw = values.correct_options || "";
    const answersRaw = values.answers || "";
    const solutionText = values.solution_text || "";
    const hint = values.hint || "";

    // question_type
    if (!questionType) {
        addError("Column 'question_type' is required (mcq or fill_in_blank).");
    } else if (!VALID_QUESTION_TYPES.includes(questionType)) {
        addError(`Column 'question_type' must be 'mcq' or 'fill_in_blank' (got '${values.question_type}').`);
    }

    // question_text
    if (!questionText) {
        addError("Column 'question_text' is required.");
    } else if (questionText.length > MAX_TEXT_LENGTH) {
        addError(`Column 'question_text' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${questionText.length}).`);
    }

    // difficulty_level (optional, defaults to moderate)
    if (!difficulty) {
        difficulty = "moderate";
    } else if (!VALID_DIFFICULTY_LEVELS.includes(difficulty)) {
        addError(`Column 'difficulty_level' must be easy, moderate or hard (got '${values.difficulty_level}').`);
    }

    // marks (required, whole number >= 1)
    let marks = null;
    if (!marksRaw) {
        addError("Column 'marks' is required.");
    } else if (!/^\d+$/.test(marksRaw) || parseInt(marksRaw, 10) < 1) {
        addError(`Column 'marks' must be a whole number of 1 or more (got '${marksRaw}').`);
    } else {
        marks = parseInt(marksRaw, 10);
    }

    // time_limit (optional, whole number of seconds)
    let timeLimit = null;
    if (timeLimitRaw) {
        if (!/^\d+$/.test(timeLimitRaw)) {
            addError(`Column 'time_limit' must be a whole number of seconds (got '${timeLimitRaw}').`);
        } else {
            timeLimit = parseInt(timeLimitRaw, 10);
        }
    }

    // topics (required, at least one, each must already exist)
    const topicNames = splitMultiValue(values.topics);
    const topicIds = [];
    if (topicNames.length === 0) {
        addError("Column 'topics' is required (one or more existing topic names separated by '|').");
    } else {
        topicNames.forEach((name) => {
            const topicId = topicMap.get(name.toLowerCase());
            if (!topicId) {
                addError(`Unknown topic '${name}' in 'topics'. Create it under the Topics tab first, or fix the spelling.`);
            } else {
                topicIds.push(topicId);
            }
        });
    }

    const options = [];
    const answers = [];

    if (questionType === "mcq") {
        if (answersRaw) {
            addError("Column 'answers' must be empty for an mcq question.");
        }

        const filledOptions = [];
        OPTION_COLUMNS.forEach((column, index) => {
            const text = (values[column] || "").trim();
            if (!text) return;
            if (text.length > MAX_TEXT_LENGTH) {
                addError(`Column '${column}' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${text.length}).`);
            }
            filledOptions.push({ position: index + 1, text });
        });

        if (filledOptions.length < 2) {
            addError("An mcq question needs at least 2 options (fill columns option_1..option_6).");
        }

        const correctTokens = splitMultiValue(correctRaw);
        const correctPositions = new Set();
        if (correctTokens.length === 0) {
            addError("Column 'correct_options' is required for mcq (e.g. 1 or 1|3, referring to option_1..option_6).");
        } else {
            correctTokens.forEach((token) => {
                if (!/^\d+$/.test(token)) {
                    addError(`Column 'correct_options' must contain option numbers 1-6 (got '${token}').`);
                    return;
                }
                const position = parseInt(token, 10);
                if (position < 1 || position > 6) {
                    addError(`Column 'correct_options' value '${position}' is out of range (use 1-6).`);
                    return;
                }
                if (!filledOptions.some((option) => option.position === position)) {
                    addError(`Column 'correct_options' points to option_${position}, but that option is empty.`);
                    return;
                }
                correctPositions.add(position);
            });
        }

        filledOptions.forEach((option) => {
            options.push({ text: option.text, is_correct: correctPositions.has(option.position) });
        });
    } else if (questionType === "fill_in_blank") {
        const hasOptionValue = OPTION_COLUMNS.some((column) => (values[column] || "").trim().length > 0);
        if (hasOptionValue) {
            addError("Option columns (option_1..option_6) must be empty for a fill_in_blank question.");
        }
        if (correctRaw) {
            addError("Column 'correct_options' must be empty for a fill_in_blank question.");
        }

        const answerTexts = splitMultiValue(answersRaw);
        if (answerTexts.length === 0) {
            addError("Column 'answers' is required for fill_in_blank (one or more answers separated by '|').");
        }
        // Match the manual form: non past-paper types allow only a single blank.
        if (paperType && paperType !== "past_paper" && answerTexts.length > 1) {
            addError("This paper type allows only 1 answer per fill_in_blank question (only past papers allow multiple blanks).");
        }
        answerTexts.forEach((text, index) => {
            if (text.length > MAX_TEXT_LENGTH) {
                addError(`An answer in 'answers' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${text.length}).`);
            }
            answers.push({ answer_text: text, sequence_number: index + 1 });
        });
    }

    // hint (optional)
    if (hint && hint.length > MAX_TEXT_LENGTH) {
        addError(`Column 'hint' must be ${MAX_TEXT_LENGTH} characters or fewer (got ${hint.length}).`);
    }

    if (rowErrors.length) {
        return { question: null, rowErrors };
    }

    return {
        question: {
            question_text: questionText,
            question_type: questionType,
            difficulty_level: difficulty,
            time_limit: timeLimit,
            marks,
            status: "active",
            topic_ids: topicIds,
            options,
            answers,
            solution_text: solutionText || null,
            hint: hint || null,
        },
        rowErrors,
    };
};

/**
 * Validate a parsed CSV against the question format.
 *
 * @param {{ headers: string[], rows: Array<{ line:number, values:Record<string,string> }> }} parsed
 * @param {Map<string,string>} topicMap - lowercased topic name -> topic id
 * @param {{ paperType?: string|null }} [options]
 * @returns {{ questions: object[], errors: Array<{ row: number|null, message: string }> }}
 */
export const validateQuestionCsv = (parsed, topicMap, options = {}) => {
    const { headers, rows } = parsed;

    const headerErrors = validateHeaders(headers);
    // If columns are wrong the row cells are misaligned, so don't validate rows.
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
