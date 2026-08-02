import { RateLimiterMemory } from "rate-limiter-flexible";
import { HTTPStatusCode } from "../constant/httpsStatusCode.js";

/**
 * Small rate-limit factory built on the `rate-limiter-flexible` package that is
 * already a dependency of this project.
 *
 * Storage is in-process, so the budget is per API instance rather than global.
 * That is the right trade for what it guards — abuse of public share endpoints,
 * not authentication — and it needs no Redis. If the API is ever scaled to
 * several instances, swap RateLimiterMemory for RateLimiterRedis here and every
 * caller keeps working unchanged.
 *
 * @param {object}   options
 * @param {number}   options.points     requests allowed per window
 * @param {number}   options.duration   window length in seconds
 * @param {string}   options.message    what the caller is told when throttled
 * @param {Function} [options.keyResolver] defaults to user id, falling back to IP
 */
export const createRateLimiter = ({ points, duration, message, keyResolver }) => {
    const limiter = new RateLimiterMemory({ points, duration });

    const defaultKeyResolver = (req) => req.user?.user_id || req.ip || "unknown";
    const resolveKey = keyResolver || defaultKeyResolver;

    return async (req, res, next) => {
        try {
            await limiter.consume(resolveKey(req));
            next();
        } catch (rejection) {
            // A rejection from `consume` is the throttle itself, not a fault.
            // Anything without msBeforeNext is a real error and must not be
            // swallowed into a misleading 429.
            if (!rejection || typeof rejection.msBeforeNext !== "number") return next(rejection);

            const retryAfterSeconds = Math.ceil(rejection.msBeforeNext / 1000) || 1;
            res.set("Retry-After", String(retryAfterSeconds));
            return res.status(HTTPStatusCode.TooManyRequests).json({
                success: false,
                message: message || "Too many requests. Please slow down and try again shortly.",
                retryAfterSeconds,
            });
        }
    };
};
