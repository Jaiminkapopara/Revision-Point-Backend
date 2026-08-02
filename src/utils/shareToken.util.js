import crypto from "crypto";

/**
 * Share tokens are bearer values that appear in a URL, so they must be
 * unguessable — an attacker who could enumerate them would get a free crawl of
 * every preview ever generated.
 *
 * 12 random bytes = 96 bits of entropy, rendered base64url (16 chars, no
 * padding, safe in a path segment and in a QR code).
 */
const TOKEN_BYTES = 12;

export const generateShareToken = () => crypto.randomBytes(TOKEN_BYTES).toString("base64url");

/**
 * Tokens only ever come off a URL, so pin the accepted shape rather than
 * handing arbitrary user input to the database.
 */
export const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{10,64}$/;

export const isValidShareToken = (token) => typeof token === "string" && SHARE_TOKEN_PATTERN.test(token);

/**
 * A stable, non-reversible id for one viewer of one link.
 *
 * Used to tell "50 people opened this" apart from "one person refreshed 50
 * times", and to rate-limit abuse. The token is mixed into the hash so the same
 * visitor produces different fingerprints on different links — the value can
 * never be used to follow someone around the product.
 */
export const buildVisitorFingerprint = (ip, userAgent, token) => {
    if (!ip && !userAgent) return null;
    return crypto
        .createHash("sha256")
        .update(`${ip || ""}|${userAgent || ""}|${token || ""}`)
        .digest("hex");
};
