import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { contactServices } from "../services/contacts.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const createContact = async (req, res) => {
    const result = await contactServices.createContact(req.body)
    httpResponse(req, res, HTTPStatusCode.Ok, "contact created successfully.", result)
}

const getAllContacts = async (req, res) => {
    const result = await contactServices.getAllContacts(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "contacts fetched successfully.", result)
}

export const contactsControllers = {
    createContact,
    getAllContacts
}
