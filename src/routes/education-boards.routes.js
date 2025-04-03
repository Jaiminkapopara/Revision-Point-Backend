import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { educationBoardsControllers } from "../controllers/education-boards.controllers.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";

const router = express.Router();

router.get("/", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(educationBoardsControllers.getAllEducationBoards))
router.get("/active", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(educationBoardsControllers.getActiveEducationBoards))
router.get("/:boardId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(educationBoardsControllers.getEducationBoardById))
router.post("/", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(educationBoardsControllers.createEducationBoard))
router.put("/:boardId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(educationBoardsControllers.updateEducationBoard))
router.delete("/:boardId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(educationBoardsControllers.deleteEducationBoard))

export default router