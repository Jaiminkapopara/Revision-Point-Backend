import express from 'express';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { authenticationHandler, authorizationHandler } from '../middlewares/auth.middleware.js';
import { Roles } from '../enum/roles.enum.js';
import { userControllers } from '../controllers/user.controllers.js';

const router = express.Router();

router.get('/:userId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userControllers.getUserById))

export default router
