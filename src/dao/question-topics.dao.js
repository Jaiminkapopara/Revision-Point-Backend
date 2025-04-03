import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE question_topics (
//     topic_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     topic_name VARCHAR(255) NOT NULL,
//     topic_description VARCHAR(255) NOT NULL,
//     parent_topic_id VARCHAR(255) NULL,
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    
//     CONSTRAINT fk_topic_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_topic_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),
//     CONSTRAINT fk_topic_parent FOREIGN KEY (parent_topic_id) REFERENCES question_topics(topic_id)
// );

const getAllQuestionTopics = async () => {
    const sql = `SELECT qt1.*, qt2.topic_name AS parent_topic_name FROM question_topics qt1 LEFT JOIN question_topics qt2 ON qt1.parent_topic_id = qt2.topic_id`;
    const result = await query(sql);
    return result;
}

const getActiveQuestionTopics = async () => {
    const sql = `SELECT * FROM question_topics WHERE status = 'active'`;
    const result = await query(sql);
    return result;
}

const getQuestionTopicById = async (topicId) => {
    if(!topicId) throw new Error("topicId is required to get a question topic.");

    const sql = `SELECT * FROM question_topics WHERE topic_id =?`;
    const result = await query(sql, [topicId]);

    if (!result.length) throw new Error(`topic with ${topicId} not found.`);

    return result[0];
}
 
const createQuestionTopic = async (topicData, userId) => {
    if(!topicData.topic_name) throw new Error("topic is required to create a new topic.");
    if(!topicData.topic_description) throw new Error("topic description is required to create a new topic.");
    if(!topicData.status) throw new Error("status is required to create a new topic.");
    if(!userId) throw new Error("userId is required to create a new topic.");

    const sql = `INSERT INTO question_topics (topic_id, topic_name, topic_description, parent_topic_id, status, created_by) VALUES (?,?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), topicData.topic_name, topicData.topic_description, topicData.parent_topic_id, topicData.status, userId]);
    return result;
}

const updateQuestionTopic = async (topicId, topicData, userId) => {
    if(!topicId) throw new Error("topicId is required to update a topic.");
    if(!topicData.topic_name) throw new Error("topic name is required to update a topic.");
    if(!topicData.status) throw new Error("status is required to update a topic.");
    if(!userId) throw new Error("userId is required to update a topic.");

    const sql = `UPDATE question_topics SET topic_name =?, topic_description =?, parent_topic_id =?, status =?, updated_by =? WHERE topic_id =?`;
    const result = await query(sql, [topicData.topic_name, topicData.topic_description, topicData.parent_topic_id, topicData.status, userId, topicId]);

    if(!result.affectedRows) throw new Error(`topic with ${topicId} not found in updateQuestionTopic.`);

    return result;
}

const deleteQuestionTopic = async (topicId, userId) => {
    if(!topicId) throw new Error("topicId is required to delete a topic.");
    if(!userId) throw new Error("userId is required to delete a topic.");

    const sql = `DELETE FROM question_topics WHERE topic_id =?`;
    const result = await query(sql, [topicId]);

    if(!result.affectedRows) throw new Error(`topic with ${topicId} not found in deleteQuestionTopic.`);

    return result;
}

export const questionTopicsDao = {
    getAllQuestionTopics,
    getActiveQuestionTopics,
    getQuestionTopicById,
    createQuestionTopic,
    updateQuestionTopic,
    deleteQuestionTopic,
 };