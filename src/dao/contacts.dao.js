import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE contacts (
//     contact_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     first_name VARCHAR(255) NOT NULL,
//     last_name VARCHAR(255) NOT NULL,
//     whatsapp_number VARCHAR(255) NULL,
//     email VARCHAR(255) NULL,
//     message VARCHAR(255) NULL
// );

const createContact = async (contactData) => {
    const sql = `INSERT INTO contacts (contact_id, created_at, first_name, last_name, whatsapp_number, email, message) VALUES (?,?,?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), new Date(), contactData.first_name, contactData.last_name, contactData.whatsapp_number, contactData.email, contactData.message]);
    return result;
}

const getAllContacts = async () => {
    const sql = `SELECT * FROM contacts`;
    const result = await query(sql);
    return result;
}

export const contactDao = {
    createContact,
    getAllContacts
}
