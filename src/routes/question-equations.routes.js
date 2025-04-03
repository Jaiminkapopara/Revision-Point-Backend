import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { getEquationsControllers } from "../controllers/question-equations.controllers.js";

const router = express.Router();

router.get('/questions/:questionId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(getEquationsControllers.getEquationsByQuestionId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(getEquationsControllers.createEquations))
router.put('/:equationId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(getEquationsControllers.updateEquations))
router.delete('/:equationId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(getEquationsControllers.deleteEquations))

export default router;