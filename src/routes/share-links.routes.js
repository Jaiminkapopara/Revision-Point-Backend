import express from "express";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { injectUser } from "../middlewares/inject-user.middleware.js";
import { createRateLimiter } from "../middlewares/rate-limit.middleware.js";
import { shareLinksControllers } from "../controllers/share-links.controllers.js";
import { Roles } from "../enum/roles.enum.js";

const router = express.Router();

// Public reads are keyed by IP and sized for a link going round a class group
// chat, not for a scraper walking the token space.
const publicShareLimiter = createRateLimiter({
    points: 120,
    duration: 60,
    message: "Too many requests. Please wait a moment and try again.",
    keyResolver: (req) => req.ip || "unknown",
});

// Minting links is cheap for us and noisy in someone's list, so it gets a much
// tighter per-user budget.
const createShareLimiter = createRateLimiter({
    points: 30,
    duration: 60,
    message: "You are creating share links too quickly. Please wait a moment.",
});

// -----------------------------------------------------------------------------
// Owner routes (authenticated)
//
// Declared before the public /:token route so a literal path segment is never
// swallowed by the token parameter.
// -----------------------------------------------------------------------------

router.get(
    "/",
    [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))],
    asyncHandler(shareLinksControllers.getMyShareLinks)
);

router.post(
    "/",
    [
        asyncHandler(authenticationHandler),
        asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS)),
        createShareLimiter,
    ],
    asyncHandler(shareLinksControllers.createShareLink)
);

router.get(
    "/:shareId/stats",
    [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))],
    asyncHandler(shareLinksControllers.getShareLinkStats)
);

router.delete(
    "/:shareId",
    [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))],
    asyncHandler(shareLinksControllers.revokeShareLink)
);

// -----------------------------------------------------------------------------
// Public routes
//
// `injectUser` rather than `authenticationHandler`: a share link must open for
// a signed-out stranger, but when the viewer does happen to be signed in we use
// that to unlock what they have already paid for.
// -----------------------------------------------------------------------------

router.get(
    "/:token",
    [publicShareLimiter, injectUser],
    asyncHandler(shareLinksControllers.resolveShareLink)
);

router.post(
    "/:token/view",
    [publicShareLimiter, injectUser],
    asyncHandler(shareLinksControllers.recordShareView)
);

export default router;
