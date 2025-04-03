import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { userBookmarkPapersControllers } from "../controllers/user-bookmark-papers.controllers.js";

const router = express.Router();

router.get('/all', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userBookmarkPapersControllers.getAllBookmarkPapers))
router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userBookmarkPapersControllers.getUserBookmarkPapers))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(userBookmarkPapersControllers.createBookmarkPaper))
router.delete('/:bookmarkPaperId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(userBookmarkPapersControllers.deleteBookmarkPaper))

export default router;