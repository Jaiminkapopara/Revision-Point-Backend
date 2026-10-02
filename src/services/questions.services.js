import envKeys from "../config/env.config.js";
import { questionEquationsDao } from "../dao/question-equations.dao.js";
import { questionHintsDao } from "../dao/question-hints.dao.js";
import { questionOptionsDao } from "../dao/question-options.dao.js";
import { questionSolutionsDao } from "../dao/question-solutions.dao.js";
import { questionsDao } from "../dao/questions.dao.js";
import { fillInBlankDao } from "../dao/fill-in-blank-answers.dao.js";
import { questionTopicsDao } from "../dao/question-topics.dao.js";
import { academicPapersDao } from "../dao/academic-papers.dao.js";
import { v4 as uuidv4 } from 'uuid';
import crypto from "node:crypto";
import { uploadObject, deleteObject } from "./aws/s3.service.js";
import { parseCsvToObjects } from "../utils/csvParser.util.js";
import { validateHeaders, validateQuestionCsv } from "../utils/questionCsvValidator.util.js";
import { readCentralDirectory, inflateEntry, isJunkEntry, ZipError } from "../utils/zipReader.util.js";
import { validateImage } from "../utils/imageValidator.util.js";
import { BULK_IMPORT_LIMITS } from "../constant/bulkImportLimits.js";
import { DAILY_QUESTIONS } from "../constant/applicationConstants.js";
import logger from "../utils/logger.util.js";

const getAllQuestionsByPaperId = async (req) => {
    const { paperId } = req.params;

    if (!paperId) {
        throw new Error("paperId is required to get all questions for a given paper");
    }

    const questions = await questionsDao.getAllQuestionsByPaperId(paperId);

    return questions;
}

const getActiveQuestionsByPaperId = async (req) => {
    const { paperId } = req.params;
    const userId = req.user.user_id;

    if (!paperId) {
        throw new Error("paperId is required to get active questions for a given paper");
    }

    const questions = await questionsDao.getActiveQuestionsByPaperId(paperId, userId);
    return questions;
}

const getAllQuestionsWithDetailsByPaperId = async (req) => {
    const { paperId } = req.params;
    const userId = req.user.user_id;

    if (!paperId) {
        throw new Error("paperId is required to get all questions for a given paper");
    }
    if (!userId) {
        throw new Error("userId is required to get all questions for a given paper");
    }

    const questions = await questionsDao.getAllQuestionsWithDetailsByPaperId(paperId, userId);
    return questions;
}

const getQuestionById = async (req) => {
    const { questionId } = req.params;

    if (!questionId) {
        throw new Error("questionId is required to get a question");
    }

    const question = await questionsDao.getQuestionById(questionId);
    return question;
}

const getLastQuestion = async (req) => {
    const question = await questionsDao.getLastQuestion();
    return question;
}

// "Today" is resolved in the audience's timezone rather than the server's, so
// the home page rotates at local midnight wherever the API happens to run.
const getCurrentDateKey = () => {
    // en-CA formats as YYYY-MM-DD, which is exactly the seed shape we want.
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: DAILY_QUESTIONS.TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

const getDailyQuestions = async (req) => {
    const dateKey = getCurrentDateKey();
    const questions = await questionsDao.getDailyQuestions(dateKey, DAILY_QUESTIONS.COUNT);

    // `date` lets the client key its cache on the day and show "questions for
    // <date>" without having to guess the server's timezone.
    return { date: dateKey, questions };
}

const createQuestion = async (req) => {
    const userId = req.user.user_id;
    const questionId = uuidv4();

    let question_image;
    const questionData = {
        questionId: questionId,
        question_text: req.body.questionText,
        question_image: question_image,
        question_type: req.body.questionType,
        difficulty_level: req.body.questionLevel,
        time_limit: req.body.timeLimit,
        paper_id: req.body.paperId,
        topic_ids: req.body.topics,
        marks: req.body.marks,
        status: req.body.status || 'active'
    }

    const questionImage = req.files.find(file => file.fieldname.startsWith("questionImage"));
    if (questionImage) {
        const fileName = questionImage.originalname;
        const mimeType = questionImage.mimetype;
        const fileData = questionImage.buffer;
        const key = `academic-papers/${req.body.paperId}/${questionId}/question-${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData, mimeType);
        question_image = key;
    }

    const createdQuestion = await questionsDao.createQuestion({ ...questionData, question_image }, userId);

    const solutionImage = req.files.find(file => file.fieldname.startsWith("solutionImage"));
    const solutionText = req.body.solutionText;
    let solution_image;
    if (solutionImage) {
        const fileName = solutionImage.originalname;
        const mimeType = solutionImage.mimetype;
        const fileData = solutionImage.buffer;
        const key = `academic-papers/${req.body.paperId}/${questionId}/solution-${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData, mimeType);
        solution_image = key;
    }
    if (solution_image || solutionText) {
        const createSolution = await questionSolutionsDao.createSolution({ question_id: questionId, solution_image: solution_image, solution_text: solutionText }, userId)
    }

    const equation = req.files.find(file => file.fieldname.startsWith("equation"));
    if (equation) {
        const fileName = equation.originalname;
        const mimeType = equation.mimetype;
        const fileData = equation.buffer;
        const key = `academic-papers/${req.body.paperId}/${questionId}/equation-${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData, mimeType);
        const equation_image = key;

        const createSolution = await questionEquationsDao.createEquations({ question_id: questionId, equation_image: equation_image }, userId)
    }

    await Promise.all(JSON.parse(req.body.options || '[]').map(async (option) => {
        const optionImageKey = `option-image-${option.sequenceNumber}`
        const optionImage = req.files.find(file => file.fieldname.startsWith(optionImageKey))

        if (optionImage) {
            const fileName = optionImage.originalname;
            const mimeType = optionImage.mimetype;
            const fileData = optionImage.buffer;
            const key = `academic-papers/${req.body.paperId}/${questionId}/option-${fileName}`;

            const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData, mimeType);
            const option_image = key;

            const createOption = await questionOptionsDao.createOption({ question_id: questionId, option_image: option_image, is_correct: option.isCorrect }, userId)
        } else {
            const createOption = await questionOptionsDao.createOption({ question_id: questionId, option_text: option.text, is_correct: option.isCorrect ? 1 : 0 }, userId)
        }

    }))

    await Promise.all(JSON.parse(req.body.fillInBlanks || '[]').map(async (fill) => {
        const createFillInBlank = await fillInBlankDao.createFillInBlank({ question_id: questionId, answer_text: fill.text, sequence_number: fill.sequenceNumber }, userId)
    }))

    if (req.body.hint) {
        const createHint = await questionHintsDao.createHint({ question_id: questionId, hint_text: req.body.hint }, userId)
    }

    return createdQuestion;
}

// Parse a value that may be a JSON-encoded array or an actual array.
const safeParseArray = (value) => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    return [];
};

// Build a unique, collision-free S3 key for a question asset uploaded during an
// edit. The uuid segment guarantees a freshly uploaded file can never overwrite
// an object we're deliberately preserving (e.g. an unchanged option image).
const s3QuestionAssetKey = (paperId, questionId, prefix, originalName) =>
    `academic-papers/${paperId}/${questionId}/${prefix}-${uuidv4().slice(0, 8)}-${s3ImageKeyName(originalName || "image")}`;

// Full, production-grade edit of a question and all of its parts.
//
// Ordering guarantees no data is ever left half-written:
//   1. Load the existing question + children so we know the OLD S3 keys.
//   2. Upload every NEW image to S3 first, remembering their keys for rollback.
//   3. Run one DB transaction that reconciles the base row + all child tables
//      (see questionsDao.updateQuestionWithDetails — options are matched by id so
//      answered options are never destroyed).
//   4. On success, delete the now-orphaned OLD objects. On failure, delete the
//      NEW objects we just uploaded and surface the error. S3 cleanup is always
//      best-effort and never fails the request over storage.
const updateQuestion = async (req) => {
    const userId = req.user?.user_id;
    const { questionId } = req.params;

    if (!userId) throw new Error("userId is required to update a question.");
    if (!questionId) throw new Error("questionId is required to update a question.");

    const paperId = req.body.paperId;
    if (!paperId) throw new Error("paperId is required to update a question.");

    // 1) Load existing state (throws if the question doesn't exist).
    const existingQuestion = await questionsDao.getQuestionById(questionId);
    const existingOptions = await questionOptionsDao.getOptionsByQuestionId(questionId);
    let existingSolution = null;
    try {
        const rows = await questionSolutionsDao.getSolutionByQuestionId(questionId);
        existingSolution = rows?.[0] || null;
    } catch {
        existingSolution = null; // no solution row yet — not an error
    }

    const files = Array.isArray(req.files) ? req.files : [];
    const findFile = (fieldPrefix) => files.find((file) => file.fieldname.startsWith(fieldPrefix));

    const uploadedKeys = []; // new objects — deleted if the DB write fails
    const orphanKeys = [];   // old objects replaced/removed — deleted after commit

    // 2a) Question image.
    const questionFormat = req.body.questionFormat;
    let question_image = existingQuestion.question_image || null;
    let question_text = null;

    if (questionFormat === "text") {
        question_text = req.body.questionText || null;
        if (existingQuestion.question_image) orphanKeys.push(existingQuestion.question_image);
        question_image = null;
    } else {
        const newQuestionImage = findFile("questionImage");
        if (newQuestionImage) {
            const key = s3QuestionAssetKey(paperId, questionId, "question", newQuestionImage.originalname);
            uploadedKeys.push(key);
            await uploadObject(envKeys.S3_BUCKET_NAME, key, newQuestionImage.buffer, newQuestionImage.mimetype);
            if (existingQuestion.question_image) orphanKeys.push(existingQuestion.question_image);
            question_image = key;
        } else if (req.body.removeQuestionImage === "true") {
            if (existingQuestion.question_image) orphanKeys.push(existingQuestion.question_image);
            question_image = null;
        }
        // else: keep the existing question image as-is
    }

    // 2b) Solution image + text.
    let solution_image = existingSolution?.solution_image || null;
    const newSolutionImage = findFile("solutionImage");
    if (newSolutionImage) {
        const key = s3QuestionAssetKey(paperId, questionId, "solution", newSolutionImage.originalname);
        uploadedKeys.push(key);
        await uploadObject(envKeys.S3_BUCKET_NAME, key, newSolutionImage.buffer, newSolutionImage.mimetype);
        if (existingSolution?.solution_image) orphanKeys.push(existingSolution.solution_image);
        solution_image = key;
    } else if (req.body.removeSolutionImage === "true") {
        if (existingSolution?.solution_image) orphanKeys.push(existingSolution.solution_image);
        solution_image = null;
    }
    const solution_text = req.body.solutionText || null;

    // 2c) Options — resolve each to its final S3 key (new upload / preserved / none).
    const existingOptionMap = new Map(existingOptions.map((option) => [option.option_id, option]));
    const incomingOptions = safeParseArray(req.body.options);
    const preservedOptionKeys = new Set();
    const resolvedOptions = [];

    for (const option of incomingOptions) {
        const optionId = option.optionId && existingOptionMap.has(option.optionId) ? option.optionId : null;
        const isCorrect = option.isCorrect ? 1 : 0;

        if (option.format === "image") {
            const newOptionImage = findFile(`option-image-${option.sequenceNumber}`);
            if (newOptionImage) {
                const key = s3QuestionAssetKey(paperId, questionId, "option", newOptionImage.originalname);
                uploadedKeys.push(key);
                await uploadObject(envKeys.S3_BUCKET_NAME, key, newOptionImage.buffer, newOptionImage.mimetype);
                resolvedOptions.push({ option_id: optionId, option_text: null, option_image: key, is_correct: isCorrect });
            } else if (option.keepImage && optionId && existingOptionMap.get(optionId)?.option_image) {
                const oldKey = existingOptionMap.get(optionId).option_image;
                preservedOptionKeys.add(oldKey);
                resolvedOptions.push({ option_id: optionId, option_text: null, option_image: oldKey, is_correct: isCorrect });
            } else {
                await cleanupS3(uploadedKeys);
                throw new Error("Every image option must have an image. Please upload an image or switch the option to text.");
            }
        } else {
            resolvedOptions.push({ option_id: optionId, option_text: option.text || null, option_image: null, is_correct: isCorrect });
        }
    }

    // Any existing option image that isn't being preserved (option deleted, image
    // replaced, or option converted to text) becomes an orphan to clean up.
    for (const option of existingOptions) {
        if (option.option_image && !preservedOptionKeys.has(option.option_image)) orphanKeys.push(option.option_image);
    }

    // 2d) Fill-in-the-blanks (drop empties; sequence is 1-based by position).
    const resolvedBlanks = safeParseArray(req.body.fillInBlanks)
        .filter((blank) => blank.text && String(blank.text).trim() !== "")
        .map((blank, index) => ({ answer_text: String(blank.text).trim(), sequence_number: Number(blank.sequenceNumber) || index + 1 }));

    const questionType = req.body.questionType;
    const questionData = {
        question: {
            paper_id: paperId,
            question_text,
            question_image,
            question_type: questionType,
            difficulty_level: req.body.questionLevel,
            time_limit: req.body.timeLimit !== undefined && req.body.timeLimit !== "" ? Number(req.body.timeLimit) : null,
            topic_ids: JSON.stringify(safeParseArray(req.body.topics)),
            status: req.body.status || "active",
            marks: req.body.marks !== undefined && req.body.marks !== "" ? Number(req.body.marks) : null,
        },
        options: questionType === "mcq" ? resolvedOptions : [],
        blanks: questionType === "fill_in_blank" ? resolvedBlanks : [],
        solution: (solution_text || solution_image) ? { solution_text, solution_image } : null,
        hint: req.body.hint ? String(req.body.hint) : null,
    };

    // 3) One atomic DB write. On any failure, remove what we just uploaded.
    try {
        await questionsDao.updateQuestionWithDetails(questionId, questionData, userId);
    } catch (error) {
        await cleanupS3(uploadedKeys);
        throw error;
    }

    // 4) Success — remove the old objects that were replaced or deleted.
    await cleanupS3(orphanKeys);

    return { questionId };
};

const deleteQuestion = async (req) => {
    const userId = req.user.user_id;
    const { questionId } = req.params;

    if (!questionId) {
        throw new Error("questionId is required to delete a question");
    }

    // Collect every S3 object this question owns BEFORE the row (and its cascaded
    // children) are gone, so nothing is orphaned in storage afterwards.
    const keys = [];
    try {
        const question = await questionsDao.getQuestionById(questionId);
        if (question?.question_image) keys.push(question.question_image);
    } catch {
        // Question not found — the delete below will surface the real error.
    }
    try {
        const options = await questionOptionsDao.getOptionsByQuestionId(questionId);
        options.forEach((option) => { if (option.option_image) keys.push(option.option_image); });
    } catch { /* ignore */ }
    try {
        const solutions = await questionSolutionsDao.getSolutionByQuestionId(questionId);
        solutions.forEach((solution) => { if (solution.solution_image) keys.push(solution.solution_image); });
    } catch { /* no solution */ }
    try {
        const equations = await questionEquationsDao.getEquationsByQuestionId(questionId);
        equations.forEach((equation) => { if (equation.equation_image) keys.push(equation.equation_image); });
    } catch { /* ignore */ }

    const deletedQuestion = await questionsDao.deleteQuestion(questionId, userId);

    // Row is gone — best-effort removal of its objects (never fail over S3).
    await cleanupS3(keys);

    return deletedQuestion;
}

const updateQuestionStatus = async (req) => {
    const userId = req.user.user_id;
    const { questionId } = req.params;
    const { status } = req.body;

    if (!questionId) {
        throw new Error("questionId is required to update question status.");
    }

    if (!status) {
        throw new Error("status is required to update question status.");
    }

    const updatedQuestionStatus = await questionsDao.updateQuestionStatus(questionId, status, userId);
    return updatedQuestionStatus;
}

// ─────────────────────────────────────────────────────────────────────────────
// Bulk question import from CSV (text) or ZIP (CSV + image files)
//
// Contract: nothing is ever thrown out of bulkCreateQuestions. Every problem the
// admin can fix is returned as { ok:false, message, errors:[{scope,row,...}] } so
// the controller can send a structured 400. Only fully-valid files touch S3/DB,
// and S3 uploads are rolled back if the DB transaction fails.
// ─────────────────────────────────────────────────────────────────────────────

// Guards against a double-submit importing the same paper twice concurrently.
const activeImports = new Set();

const fileError = (message) => ({
    ok: false,
    message,
    errors: [{ scope: "file", row: null, message }],
    totalRows: 0,
});

const isZipMagic = (buf) => buf.length >= 2 && buf[0] === 0x50 && buf[1] === 0x4b; // "PK"

const extensionOf = (name) => {
    const dot = String(name || "").lastIndexOf(".");
    return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
};

// Build a safe, bounded, collision-free S3 object name from a zip basename.
// A short content hash of the original name guarantees distinct basenames map to
// distinct keys even after sanitising, and keeps the key well under VARCHAR(255).
const s3ImageKeyName = (basename) => {
    const nfc = String(basename).normalize("NFC");
    const dot = nfc.lastIndexOf(".");
    let stem = dot > 0 ? nfc.slice(0, dot) : nfc;
    let ext = dot > 0 ? nfc.slice(dot + 1).toLowerCase() : "";
    ext = ext.replace(/[^a-z0-9]/g, "");
    stem = stem.replace(/[^A-Za-z0-9._-]/g, "_").replace(/^[._]+/, "");
    if (!stem) stem = "image";
    if (stem.length > 60) stem = stem.slice(0, 60);
    const hash = crypto.createHash("sha1").update(nfc).digest("hex").slice(0, 8);
    return ext ? `${stem}-${hash}.${ext}` : `${stem}-${hash}`;
};

const s3ArchiveName = (name) => {
    const base = String(name || "upload").split(/[\\/]/).pop().normalize("NFC").replace(/[^A-Za-z0-9._-]/g, "_");
    return base.slice(0, 80) || "upload";
};

// Best-effort delete of S3 objects; never throws over the caller's real error.
const cleanupS3 = async (keys) => {
    if (!keys.length) return;
    await Promise.allSettled(
        keys.map(async (key) => {
            try {
                await deleteObject(envKeys.S3_BUCKET_NAME, key);
            } catch (error) {
                logger.error(`Bulk import: failed to clean up S3 object ${key}:`, error);
            }
        })
    );
};

const bulkCreateQuestions = async (req) => {
    const userId = req.user?.user_id;
    const { paperId } = req.params;
    const file = req.file;

    if (!userId) throw new Error("userId is required to bulk create questions.");
    if (!paperId) return fileError("A paper is required to import questions into.");
    if (!file || !file.buffer) return fileError("Please choose a .zip or .csv file to upload.");

    if (activeImports.has(paperId)) {
        return fileError("An import for this paper is already in progress. Please wait for it to finish before starting another.");
    }
    activeImports.add(paperId);
    try {
        return await runBulkImport({ userId, paperId, file });
    } catch (unexpected) {
        // No exception may reach the global handler (it would become an opaque 500).
        logger.error("Unexpected error during bulk question import:", unexpected);
        return fileError("Something went wrong while importing. Nothing was saved. Please check the file and try again.");
    } finally {
        activeImports.delete(paperId);
    }
};

const runBulkImport = async ({ userId, paperId, file }) => {
    // The paper must exist before we touch anything.
    try {
        await academicPapersDao.getAcademicPaperById(paperId);
    } catch (error) {
        return fileError("The paper you are importing into could not be found.");
    }

    // Unique per import run. Scoping every uploaded object under this id means a
    // failed import's cleanup can only ever delete its OWN objects — never images
    // a previous successful import committed under the same paper/basename.
    const importId = uuidv4();

    const buffer = file.buffer;
    const name = (file.originalname || "").toLowerCase();
    const looksZip = isZipMagic(buffer) || name.endsWith(".zip");
    const looksCsv = name.endsWith(".csv");

    let csvText;
    let imageIndex = null; // Map<lowercaseBasename, entry> for zip uploads
    let zipBuffer = null;

    if (looksZip) {
        let entries;
        try {
            entries = readCentralDirectory(buffer, { maxEntries: BULK_IMPORT_LIMITS.MAX_ZIP_ENTRIES });
        } catch (error) {
            return fileError(error instanceof ZipError ? error.message : "The zip file could not be read.");
        }

        const usable = entries.filter((entry) => !isJunkEntry(entry.name));

        const csvEntries = usable.filter((entry) => /\.csv$/i.test(entry.basename));
        if (csvEntries.length === 0) return fileError("The zip must contain exactly one .csv file, but none was found.");
        if (csvEntries.length > 1) {
            return fileError(`The zip must contain exactly one .csv file, but ${csvEntries.length} were found: ${csvEntries.map((e) => e.basename).join(", ")}.`);
        }

        // Index images by basename and reject case-insensitive duplicates, which
        // would otherwise silently bind the wrong image to a question.
        imageIndex = new Map();
        const collisions = new Set();
        for (const entry of usable) {
            if (!BULK_IMPORT_LIMITS.ALLOWED_IMAGE_EXTENSIONS.includes(extensionOf(entry.basename))) continue;
            const key = entry.basename.toLowerCase();
            if (imageIndex.has(key)) collisions.add(entry.basename);
            else imageIndex.set(key, entry);
        }
        if (collisions.size) {
            return fileError(`The zip has images with duplicate names (ignoring folders and letter case): ${[...collisions].join(", ")}. Every image filename must be unique.`);
        }

        try {
            csvText = (await inflateEntry(buffer, csvEntries[0], BULK_IMPORT_LIMITS.MAX_CSV_BYTES)).toString("utf-8");
        } catch (error) {
            return fileError(error instanceof ZipError ? error.message : "The CSV inside the zip could not be read.");
        }
        zipBuffer = buffer;
    } else if (looksCsv) {
        csvText = buffer.toString("utf-8");
    } else {
        return fileError("The uploaded file must be a .zip or a .csv.");
    }

    const parsed = parseCsvToObjects(csvText);

    if (parsed.rows.length === 0) {
        const headerErrors = validateHeaders(parsed.headers);
        if (headerErrors.length) {
            return { ok: false, message: "Your CSV columns don't match the required format. Nothing was imported.", errors: headerErrors, totalRows: 0 };
        }
        return fileError("Your CSV has a header row but no question rows.");
    }
    if (parsed.rows.length > BULK_IMPORT_LIMITS.MAX_QUESTIONS) {
        return fileError(`You can import up to ${BULK_IMPORT_LIMITS.MAX_QUESTIONS} questions at a time. Your file has ${parsed.rows.length} rows.`);
    }

    // Case-insensitive topic-name -> topic-id lookup.
    const topics = await questionTopicsDao.getAllQuestionTopics();
    const topicMap = new Map();
    topics.forEach((topic) => topicMap.set(String(topic.topic_name).trim().toLowerCase(), topic.topic_id));

    // Mirror the manual form: only past papers allow multiple blanks.
    let paperType = null;
    try {
        paperType = await academicPapersDao.getPaperTypeByPaperId(paperId);
    } catch (error) {
        paperType = null;
    }

    // 1) Pure CSV validation (collects ALL row/header problems).
    const { questions, errors } = validateQuestionCsv(parsed, topicMap, { paperType, imageIndex });

    // 2) Binary validation of every referenced image (magic bytes, size, dims),
    //    attributed back to each referencing row+column. Images are inflated one
    //    at a time and discarded, with a running cap on total inflated bytes.
    const uniqueImages = new Map(); // lowercaseBasename -> { basename, entry, refs:[{row,column}], mime }
    const imageErrors = [];
    if (imageIndex) {
        for (const question of questions) {
            for (const ref of question.imageRefs || []) {
                const key = ref.basename.toLowerCase();
                let record = uniqueImages.get(key);
                if (!record) {
                    record = { basename: ref.basename, entry: imageIndex.get(key), refs: [] };
                    uniqueImages.set(key, record);
                }
                record.refs.push({ row: question.row, column: ref.column });
            }
        }

        let runningTotal = 0;
        let bombed = false;
        for (const [, record] of uniqueImages) {
            let imageBuffer;
            try {
                imageBuffer = await inflateEntry(zipBuffer, record.entry, BULK_IMPORT_LIMITS.MAX_IMAGE_BYTES);
            } catch (error) {
                const reason = error instanceof ZipError ? error.message : "the image could not be read";
                record.refs.forEach((r) => imageErrors.push({ scope: "row", row: r.row, column: r.column, filename: record.basename, message: `Image '${record.basename}': ${reason}.` }));
                continue;
            }

            runningTotal += imageBuffer.length;
            if (runningTotal > BULK_IMPORT_LIMITS.MAX_TOTAL_UNCOMPRESSED_BYTES) {
                imageErrors.push({ scope: "file", row: null, message: `The images are too large in total once opened (over ${Math.round(BULK_IMPORT_LIMITS.MAX_TOTAL_UNCOMPRESSED_BYTES / (1024 * 1024))}MB). Please reduce the number or size of images.` });
                bombed = true;
                break;
            }

            const result = validateImage(imageBuffer, extensionOf(record.basename));
            if (!result.ok) {
                record.refs.forEach((r) => imageErrors.push({ scope: "row", row: r.row, column: r.column, filename: record.basename, message: `Image '${record.basename}': ${result.reason}.` }));
            } else {
                record.mime = result.mime;
            }
            if (bombed) break;
        }
    }

    const allErrors = [...errors, ...imageErrors];
    if (allErrors.length) {
        allErrors.sort((a, b) => {
            if (a.scope !== b.scope) return a.scope === "file" ? -1 : 1;
            return (a.row || 0) - (b.row || 0);
        });
        return {
            ok: false,
            message: `We found ${allErrors.length} problem${allErrors.length > 1 ? "s" : ""}. Nothing was imported — please fix the item(s) below and upload again.`,
            errors: allErrors,
            totalRows: parsed.rows.length,
        };
    }

    // Everything is valid. Assign ids and staggered created_at timestamps up front
    // so S3 keys and DB rows agree. MySQL DATETIME has 1-second resolution and
    // CURRENT_TIMESTAMP is fixed within a transaction, so all bulk-inserted rows
    // would get the same created_at — making ORDER BY created_at non-deterministic.
    // By explicitly setting created_at 1 second apart per row, the original CSV
    // order is preserved naturally without any schema changes.
    const baseTime = new Date();
    for (let i = 0; i < questions.length; i++) {
        questions[i].question_id = uuidv4();
        const ts = new Date(baseTime.getTime() + i * 1000);
        questions[i].created_at = ts.toISOString().slice(0, 19).replace('T', ' ');
    }

    // 3) Upload each unique image once, tracking keys for rollback.
    const cleanupKeys = [];
    if (imageIndex && uniqueImages.size) {
        try {
            for (const [, record] of uniqueImages) {
                const imageBuffer = await inflateEntry(zipBuffer, record.entry, BULK_IMPORT_LIMITS.MAX_IMAGE_BYTES);
                const key = `academic-papers/${paperId}/bulk-images/${importId}/${s3ImageKeyName(record.basename)}`;
                cleanupKeys.push(key); // add BEFORE the PUT so a mid-flight failure is still cleaned up
                await uploadObject(envKeys.S3_BUCKET_NAME, key, imageBuffer, record.mime);
                record.key = key;
            }
        } catch (uploadError) {
            logger.error("Bulk import: image upload to S3 failed:", uploadError);
            await cleanupS3(cleanupKeys);
            return fileError("We couldn't upload the images to storage. Nothing was imported. Please try again.");
        }

        // Wire the resolved S3 keys onto the question objects for insertion.
        for (const question of questions) {
            if (question.question_image_ref) question.question_image = uniqueImages.get(question.question_image_ref.toLowerCase())?.key || null;
            for (const option of question.options || []) {
                if (option.image_ref) option.image = uniqueImages.get(option.image_ref.toLowerCase())?.key || null;
            }
            if (question.solution_image_ref) question.solution_image = uniqueImages.get(question.solution_image_ref.toLowerCase())?.key || null;
        }
    }

    // 4) Insert everything in one transaction; roll back S3 if the DB fails.
    let result;
    try {
        result = await questionsDao.bulkInsertQuestions(paperId, questions, userId);
    } catch (dbError) {
        logger.error("Bulk import: database insert failed:", dbError);
        await cleanupS3(cleanupKeys);
        return fileError("We couldn't save the questions. Nothing was imported (any uploaded images were removed). Please try again.");
    }

    // 5) Best-effort archive of the original upload (never fails the request).
    try {
        const archiveKey = `academic-papers/${paperId}/bulk-uploads/${uuidv4()}-${s3ArchiveName(file.originalname)}`;
        await uploadObject(envKeys.S3_BUCKET_NAME, archiveKey, file.buffer, file.mimetype);
    } catch (archiveError) {
        logger.error("Bulk import: archive to S3 failed (questions were still imported):", archiveError);
    }

    return { ok: true, inserted: result.inserted, totalRows: parsed.rows.length, imagesUploaded: cleanupKeys.length };
};

export const questionsServices = {
    getAllQuestionsByPaperId,
    getActiveQuestionsByPaperId,
    getAllQuestionsWithDetailsByPaperId,
    getQuestionById,
    getLastQuestion,
    getDailyQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    updateQuestionStatus,
    bulkCreateQuestions
}