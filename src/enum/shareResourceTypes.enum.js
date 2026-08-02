/**
 * What a share link can point at. These strings are the `resource_type` ENUM in
 * the share_links table and the discriminator the frontend switches on, so they
 * must stay in lockstep with both.
 */
export const ShareResourceTypes = {
    PAPER: "paper",
    QUESTION: "question",
    PAPER_GROUP: "paper_group",
    PAPER_CATEGORY: "paper_category",
    ATTEMPT: "attempt",
};

export const SHARE_RESOURCE_TYPE_VALUES = Object.values(ShareResourceTypes);

export const ShareLinkStatus = {
    ACTIVE: "active",
    REVOKED: "revoked",
};

export const ShareVisitEventTypes = {
    VIEW: "view",
    SIGNUP: "signup",
    PURCHASE: "purchase",
};

/**
 * Why a link stopped working. The frontend renders a different empty state for
 * each, so "this expired" never looks like "this never existed".
 */
export const ShareUnavailableReasons = {
    NOT_FOUND: "not_found",
    REVOKED: "revoked",
    EXPIRED: "expired",
    VIEW_LIMIT_REACHED: "view_limit_reached",
    RESOURCE_UNAVAILABLE: "resource_unavailable",
};
