import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { userBookmarkPapersServices } from "../services/user-bookmark-papers.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllBookmarkPapers = async (req, res) => {
    const result = await  userBookmarkPapersServices.getAllBookmarkPapers(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "bookmarked paper fetched successfully.", result)   
}

const getUserBookmarkPapers = async (req, res) => {
    const result = await userBookmarkPapersServices.getUserBookmarkPapers(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "bookmarked papers fetched successfully.", result)
}

const createBookmarkPaper = async (req, res) => {
    const result = await userBookmarkPapersServices.createBookmarkPaper(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "bookmark paper created successfully.", result)
}

const deleteBookmarkPaper = async (req, res) => {
    const result = await userBookmarkPapersServices.deleteBookmarkPaper(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "bookmark paper deleted successfully.", result)
}

export const userBookmarkPapersControllers = {
    getAllBookmarkPapers,
    getUserBookmarkPapers,
    createBookmarkPaper,
    deleteBookmarkPaper,
};