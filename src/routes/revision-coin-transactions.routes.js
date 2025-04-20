import express from "express";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { revisionCoinTransactionsControllers } from "../controllers/revision-coin-transactions.controllers.js";

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(revisionCoinTransactionsControllers.getAllRevisionCoinTransactions))
router.get('/:userId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(revisionCoinTransactionsControllers.getRevisionCoinTransactionsByUserId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(revisionCoinTransactionsControllers.createRevisionCoinTransaction))
router.put('/:transactionId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(revisionCoinTransactionsControllers.updateRevisionCoinTransaction))

export default router;