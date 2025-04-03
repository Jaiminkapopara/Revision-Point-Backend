import {  questionTopicsDao } from "../dao/question-topics.dao.js"

const getAllQuestionTopics = async (req) => {
    const topics = await questionTopicsDao.getAllQuestionTopics();
    return topics;
}

const getActiveQuestionTopics = async (req) => {
    const activeTopics = await questionTopicsDao.getActiveQuestionTopics();
    return activeTopics;
}

const getQuestionTopicById = async (req) => {
    const { topicId } = req.params;

    const topic = await questionTopicsDao.getQuestionTopicById(topicId);
    return topic;
}

const createQuestionTopic = async (req) => {
    const userId = req.user.user_id;

    const createdTopic = await questionTopicsDao.createQuestionTopic(req.body, userId);
    return createdTopic;
}

const updateQuestionTopic = async (req) => {
    const userId = req.user.user_id;
    const { topicId } = req.params;

    const updatedTopic = await questionTopicsDao.updateQuestionTopic(topicId, req.body, userId)
    return updatedTopic;
}

const deleteQuestionTopic = async (req) => {
    const userId = req.user.user_id;
    const { topicId } = req.params;

    const deletedTopic = await questionTopicsDao.deleteQuestionTopic(topicId, userId);
    return deletedTopic;
}

export const questionTopicsServices = {
    getAllQuestionTopics,
    getActiveQuestionTopics,
    getQuestionTopicById,
    createQuestionTopic,
    updateQuestionTopic,
    deleteQuestionTopic,
}