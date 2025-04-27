import express from 'express';
import { authControllers } from '../controllers/auth.controllers.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';

const router = express.Router();

router.post('/sign-up', asyncHandler(authControllers.userSignUp))
router.post('/sign-in', asyncHandler(authControllers.userSignIn))
router.post('/sign-out', asyncHandler(authControllers.userSignOut))

export default router;