import { contactDao } from "../dao/contacts.dao.js";

const createContact = async (contactData) => {
    if (!contactData.first_name) throw new Error("first_name is required to create contact.")
    if (!contactData.last_name) throw new Error("last_name is required to create contact.")
    if (!contactData.email) throw new Error("email is required to create contact.")
    if (!contactData.message) throw new Error("message is required to create contact.")

    const result = await contactDao.createContact(contactData);
    return result;
}

const getAllContacts = async () => {
    const result = await contactDao.getAllContacts();
    return result;
}

export const contactServices = {
    createContact,
    getAllContacts
}
