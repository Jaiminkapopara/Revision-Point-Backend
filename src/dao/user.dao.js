import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE users (
//     user_id VARCHAR(255) PRIMARY KEY,  
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     first_name VARCHAR(50) NOT NULL,
//     last_name VARCHAR(50) NOT NULL,
//     user_name VARCHAR(50) UNIQUE NOT NULL,
//     email VARCHAR(100) UNIQUE NOT NULL,
//     password_hash VARCHAR(255) NOT NULL,
//     user_type ENUM('student', 'admin') NOT NULL DEFAULT 'student',
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',  
//     whatsapp_number VARCHAR(20) UNIQUE,
//     age_group ENUM('pre_11_+', '11_+', '13_+', '1_to_6') NOT NULL,

//     CONSTRAINT uq_user_name UNIQUE (user_name), 
//     CONSTRAINT uq_user_email UNIQUE (email),
//     CONSTRAINT fk_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );


const getUserByEmail = async (email) => {

    if (!email) throw new Error("Email is required");

    const sql = `SELECT * FROM users WHERE email = ?`;
    const result = await query(sql, [email]);
    return result;
}

const getUserByUserName = async (userName) => {

    if (!userName) throw new Error("User name is required");

    const sql = `SELECT * FROM users WHERE user_name =?`;
    const result = await query(sql, [userName]);
    return result;
}

const getUserById = async (userId) => {

    if (!userId) throw new Error("User id is required");

    const sql = `SELECT * FROM users WHERE user_id =?`;
    const result = await query(sql, [userId]);
    return result;
}

const createUser = async (userData) => {

    if (!userData.userId) {
        throw new Error("user id is required to create user.");
    }
    if (!userData.email || !userData.password || !userData.first_name || !userData.last_name || !userData.user_name || !userData.user_type || !userData.age_group) {
        throw new Error("email, password, first name, last name, user name, user type and age group are required to create user.");
    }

    const sql = `INSERT INTO users (user_id, email, password_hash, first_name, last_name, user_name, user_type, whatsapp_number, age_group) VALUES (?,?,?,?,?,?,?,?,?)`;
    const result = await query(sql, [userData.userId, userData.email, userData.password, userData.first_name, userData.last_name, userData.user_name, userData.user_type, userData.whatsapp_number, userData.age_group]);
    return result;
}

const getUser = async (userData) => {

    if (!userData.email || !userData.password) {
        throw new Error("email and password is required to get user.")
    }

    const sql = `SELECT * FROM users WHERE email = ?;`
    const result = await query(sql, [userData.email])

    if (result.length <= 0) {
        throw new Error("user not found for this email.")
    }

    return result[0];
}

export const userDao = {
    getUserByEmail,
    getUserByUserName,
    getUserById,
    createUser,
    getUser
}