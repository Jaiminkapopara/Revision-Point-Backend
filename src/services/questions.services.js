import envKeys from "../config/env.config.js";
import { questionEquationsDao } from "../dao/question-equations.dao.js";
import { questionHintsDao } from "../dao/question-hints.dao.js";
import { questionOptionsDao } from "../dao/question-options.dao.js";
import { questionSolutionsDao } from "../dao/question-solutions.dao.js";
import { questionsDao } from "../dao/questions.dao.js";
import { fillInBlankDao } from "../dao/fill-in-blank-answers.dao.js";
import { v4 as uuidv4 } from 'uuid';
import { uploadObject } from "./aws/s3.service.js";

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

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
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

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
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

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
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

            const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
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

const updateQuestion = async (req) => {
    const userId = req.user.user_id;
    const { questionId } = req.params;

    const updatedQuestion = await questionsDao.updateQuestion(questionId, req.body, userId);
    return updatedQuestion;
}

const deleteQuestion = async (req) => {
    const userId = req.user.user_id;
    const { questionId } = req.params;

    if (!questionId) {
        throw new Error("questionId is required to delete a question");
    }

    const deletedQuestion = await questionsDao.deleteQuestion(questionId, userId);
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

export const questionsServices = {
    getAllQuestionsByPaperId,
    getActiveQuestionsByPaperId,
    getAllQuestionsWithDetailsByPaperId,
    getQuestionById,
    getLastQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    updateQuestionStatus
}