import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { schoolsServices } from "../services/schools.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllSchools = async (req, res) => {
    const result = await  schoolsServices.getAllSchools(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all school fetched successfully.", result)   
}

const getActiveSchools = async (req, res) => {
    const result = await schoolsServices.getActiveSchools(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active school fetched successfully.", result)
}

const getSchoolById = async (req, res) => {
    const result = await schoolsServices.getSchoolById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school fetched successfully by school id.", result)
}

const createSchool = async (req, res) => {
    const result = await schoolsServices.createSchool(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school created successfully", result)
}

const updateSchool = async (req, res) => {
    const result = await schoolsServices.updateSchool(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school updated successfully", result)
}

const deleteSchool = async (req, res) => {
    const result = await schoolsServices.deleteSchool(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school deleted successfully", result)
}

/*--------------------------------------------------*/
/*                    SCHOOL EXAMS                  */
/*--------------------------------------------------*/

const createSchoolExam = async (req, res) => {
    const result = await schoolsServices.createSchoolExam(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school exam created successfully", result)
}

const updateSchoolExam = async (req, res) => {
    const result = await schoolsServices.updateSchoolExam(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school exam updated successfully", result)
}

const getSchoolExamById = async (req, res) => {
    const result = await schoolsServices.getSchoolExamById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school exam fetched successfully by school exam id.", result)
}

const getSchoolExamsBySchoolId = async (req, res) => {
    const result = await schoolsServices.getSchoolExamsBySchoolId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school exams fetched successfully by school id.", result)
}

const deleteSchoolExam = async (req, res) => {
    const result = await schoolsServices.deleteSchoolExam(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school exam deleted successfully", result)
}

/*--------------------------------------------------*/
/*               SCHOOL INTERVIEW TIPS              */
/*--------------------------------------------------*/

const createSchoolInterviewTip = async (req, res) => {
    const result = await schoolsServices.createSchoolInterviewTip(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school interview tip created successfully", result)
}

const updateSchoolInterviewTip = async (req, res) => {
    const result = await schoolsServices.updateSchoolInterviewTip(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school interview tip updated successfully", result)
}

const getSchoolInterviewTipById = async (req, res) => {
    const result = await schoolsServices.getSchoolInterviewTipById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school interview tip fetched successfully by school interview tip id.", result)
}

const getSchoolInterviewTipsBySchoolId = async (req, res) => {
    const result = await schoolsServices.getSchoolInterviewTipsBySchoolId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school interview tips fetched successfully by school id.", result)
}

const deleteSchoolInterviewTip = async (req, res) => {
    const result = await schoolsServices.deleteSchoolInterviewTip(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school interview tip deleted successfully", result)
}

/*--------------------------------------------------*/
/*                   SCHOOL FAQ                     */
/*--------------------------------------------------*/

const createSchoolFaq = async (req, res) => {
    const result = await schoolsServices.createSchoolFaq(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school faq created successfully", result)
}

const updateSchoolFaq = async (req, res) => {
    const result = await schoolsServices.updateSchoolFaq(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school faq updated successfully", result)
}

const getSchoolFaqById = async (req, res) => {
    const result = await schoolsServices.getSchoolFaqById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school faq fetched successfully by school faq id.", result)
}

const getSchoolFaqsBySchoolId = async (req, res) => {
    const result = await schoolsServices.getSchoolFaqsBySchoolId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school faqs fetched successfully by school id.", result)
}

const deleteSchoolFaq = async (req, res) => {
    const result = await schoolsServices.deleteSchoolFaq(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school faq deleted successfully", result)
}

export const schoolsControllers = {
    getAllSchools,
    getActiveSchools,
    getSchoolById,
    createSchool,
    updateSchool,
    deleteSchool,
    createSchoolExam,
    updateSchoolExam,
    getSchoolExamById,
    getSchoolExamsBySchoolId,
    deleteSchoolExam,
    createSchoolInterviewTip,
    updateSchoolInterviewTip,
    getSchoolInterviewTipById,
    getSchoolInterviewTipsBySchoolId,
    deleteSchoolInterviewTip,
    createSchoolFaq,
    updateSchoolFaq,
    getSchoolFaqById,
    getSchoolFaqsBySchoolId,
    deleteSchoolFaq
} 
