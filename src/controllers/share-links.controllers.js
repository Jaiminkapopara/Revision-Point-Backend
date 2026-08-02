import { HTTPStatusCode } from "../constant/httpsStatusCode.js";
import { shareLinksServices } from "../services/share-links.services.js";
import { httpResponse } from "../utils/httpResponse.util.js";

/**
 * The global error handler in app.js rewrites every thrown error to a 500, so
 * anything that needs a 4xx or a structured body is sent from here instead of
 * being raised. See src/services/share-links.services.js, which returns result
 * objects rather than throwing for the same reason.
 */
const sendServiceError = (res, result, fallbackStatus = HTTPStatusCode.BadRequest) =>
    res.status(result?.statusCode || fallbackStatus).json({
        success: false,
        message: result?.message || "Something went wrong.",
    });

const createShareLink = async (req, res) => {
    const result = await shareLinksServices.createShareLink(req);

    if (!result.ok) return sendServiceError(res, result);

    return httpResponse(
        req,
        res,
        result.created ? HTTPStatusCode.Created : HTTPStatusCode.Ok,
        result.created ? "Share link created successfully." : "Existing share link returned.",
        result.shareLink
    );
};

/**
 * Public. Always answers 200: "this link expired" is a real, renderable state
 * of a link that exists, and the landing page needs the reason to say so
 * properly instead of showing a generic 404.
 */
const resolveShareLink = async (req, res) => {
    const result = await shareLinksServices.resolveShareLink(req);

    if (!result.available) {
        return httpResponse(req, res, HTTPStatusCode.Ok, "Share link is not available.", {
            available: false,
            reason: result.reason,
        });
    }

    const { ok, ...payload } = result;
    return httpResponse(req, res, HTTPStatusCode.Ok, "Share link resolved successfully.", payload);
};

/** Public. Called by the browser after the page renders — see the service. */
const recordShareView = async (req, res) => {
    const result = await shareLinksServices.recordShareView(req);

    if (!result.ok) return sendServiceError(res, result, HTTPStatusCode.NotFound);

    return httpResponse(req, res, HTTPStatusCode.Ok, "Share view recorded.", {
        counted: result.counted,
        unique: result.unique,
    });
};

const getMyShareLinks = async (req, res) => {
    const result = await shareLinksServices.getMyShareLinks(req);

    if (!result.ok) return sendServiceError(res, result);

    return httpResponse(req, res, HTTPStatusCode.Ok, "Share links fetched successfully.", result.shareLinks);
};

const revokeShareLink = async (req, res) => {
    const result = await shareLinksServices.revokeShareLink(req);

    if (!result.ok) return sendServiceError(res, result, HTTPStatusCode.NotFound);

    return httpResponse(req, res, HTTPStatusCode.Ok, "Share link revoked successfully.", null);
};

const getShareLinkStats = async (req, res) => {
    const result = await shareLinksServices.getShareLinkStats(req);

    if (!result.ok) return sendServiceError(res, result, HTTPStatusCode.NotFound);

    return httpResponse(req, res, HTTPStatusCode.Ok, "Share link stats fetched successfully.", result.stats);
};

export const shareLinksControllers = {
    createShareLink,
    resolveShareLink,
    recordShareView,
    getMyShareLinks,
    revokeShareLink,
    getShareLinkStats,
};
