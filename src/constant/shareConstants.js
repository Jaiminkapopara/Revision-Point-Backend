/**
 * Tunables for the sharing feature. Kept in one place so the preview/paywall
 * balance can be adjusted without hunting through service code.
 */
export const SHARE_LIMITS = {
    /** Questions revealed on a shared PREMIUM paper before the paywall. */
    PREVIEW_QUESTION_COUNT: 3,

    /** Papers listed on a shared paper group. */
    PREVIEW_PAPER_COUNT: 12,

    /** Groups listed on a shared category. */
    PREVIEW_GROUP_COUNT: 12,

    /** Ceiling for `expires_in_days` when a link is created. */
    MAX_EXPIRY_DAYS: 365,

    /** Ceiling for `max_views` when a link is created. */
    MAX_VIEW_LIMIT: 1_000_000,

    /** Active links one user may hold. Stops a script minting links forever. */
    MAX_ACTIVE_LINKS_PER_USER: 500,

    /**
     * Repeat opens by the same fingerprint inside this window count once toward
     * `unique_view_count` and are not written as new visit rows.
     */
    VISIT_DEDUPE_WINDOW_MINUTES: 30,

    /** Longest owner-supplied label we store. */
    MAX_TITLE_LENGTH: 120,
};

/**
 * Signed S3 URLs are handed to anonymous visitors, so they get a much shorter
 * life than the 1h default used inside the authenticated app.
 */
export const SHARE_SIGNED_URL_TTL_SECONDS = 15 * 60;
