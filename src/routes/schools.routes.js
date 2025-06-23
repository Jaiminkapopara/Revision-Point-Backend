import express from "express";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { schoolsControllers } from "../controllers/schools.controllers.js";
import multer from "multer";

const upload = multer();

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getAllSchools))
router.get('/active', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getActiveSchools))
router.get('/:schoolId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getSchoolById))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN)), upload.single('logo_path[]')], asyncHandler(schoolsControllers.createSchool))
router.put("/:schoolId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN)), upload.single('logo_path[]')], asyncHandler(schoolsControllers.updateSchool))
router.delete("/:schoolId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.deleteSchool))

/*--------------------------------------------------*/
/*                    SCHOOL EXAMS                  */
/*--------------------------------------------------*/
router.post("/exam", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.createSchoolExam))
router.put("/exam/:schoolExamId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.updateSchoolExam))
router.get("/exam/:schoolExamId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getSchoolExamById))
router.get("/exams/school/:schoolId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getSchoolExamsBySchoolId))
router.delete("/exam/:schoolExamId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.deleteSchoolExam))

/*--------------------------------------------------*/
/*               SCHOOL INTERVIEW TIPS              */
/*--------------------------------------------------*/
router.post("/interview-tip", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.createSchoolInterviewTip))
router.put("/interview-tip/:schoolInterviewTipId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.updateSchoolInterviewTip))
router.get("/interview-tip/:schoolInterviewTipId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getSchoolInterviewTipById))
router.get("/interview-tips/school/:schoolId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getSchoolInterviewTipsBySchoolId))
router.delete("/interview-tip/:schoolInterviewTipId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.deleteSchoolInterviewTip))

/*--------------------------------------------------*/
/*                   SCHOOL FAQ                     */
/*--------------------------------------------------*/
router.post("/faq", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.createSchoolFaq))
router.put("/faq/:schoolFaqId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.updateSchoolFaq))
router.get("/faq/:schoolFaqId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getSchoolFaqById))
router.get("/faqs/school/:schoolId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(schoolsControllers.getSchoolFaqsBySchoolId))
router.delete("/faq/:schoolFaqId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(schoolsControllers.deleteSchoolFaq))


export default router;