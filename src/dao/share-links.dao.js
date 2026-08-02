import query, { withTransaction } from "../helpers/query.helper.js";
import { v4 as uuidv4 } from "uuid";
import { ShareLinkStatus, ShareVisitEventTypes } from "../enum/shareResourceTypes.enum.js";
import { SHARE_LIMITS } from "../constant/shareConstants.js";

// CREATE TABLE share_links (
//     share_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//     share_token VARCHAR(64) NOT NULL,
//     resource_type ENUM('paper','question','paper_group','paper_category','attempt') NOT NULL,
//     resource_id VARCHAR(255) NOT NULL,
//     shared_by VARCHAR(255) NULL,
//     status ENUM('active','revoked') NOT NULL DEFAULT 'active',
//     expires_at DATETIME NULL,
//     max_views INT NULL,
//     view_count INT NOT NULL DEFAULT 0,
//     unique_view_count INT NOT NULL DEFAULT 0,
//     last_viewed_at DATETIME NULL,
//     title VARCHAR(255) NULL,
//     CONSTRAINT uq_share_token UNIQUE (share_token),
//     CONSTRAINT fk_share_link_shared_by FOREIGN KEY (shared_by) REFERENCES users(user_id)
// );

/**
 * Resolve a public token. Deliberately returns the row whatever its status —
 * the service decides between "expired", "revoked" and "gone", which lets the
 * landing page explain itself instead of showing a bare 404.
 */
const getShareLinkByToken = async (shareToken) => {
    if (!shareToken) throw new Error("shareToken is required to get a share link.");

    const sql = `SELECT
                    sl.*,
                    u.user_name  AS shared_by_user_name,
                    u.first_name AS shared_by_first_name,
                    u.last_name  AS shared_by_last_name
                 FROM share_links sl
                 LEFT JOIN users u ON u.user_id = sl.shared_by
                 WHERE sl.share_token = ?`;
    const result = await query(sql, [shareToken]);
    return result[0] || null;
};

const getShareLinkById = async (shareId) => {
    if (!shareId) throw new Error("shareId is required to get a share link.");

    const sql = `SELECT * FROM share_links WHERE share_id = ?`;
    const result = await query(sql, [shareId]);
    return result[0] || null;
};

/**
 * The one active link a user already holds for a resource, if any. Sharing the
 * same paper twice should hand back the same URL rather than littering the
 * owner's list with duplicates.
 */
const getActiveShareLinkForResource = async (userId, resourceType, resourceId) => {
    if (!userId || !resourceType || !resourceId) return null;

    const sql = `SELECT * FROM share_links
                 WHERE shared_by = ?
                   AND resource_type = ?
                   AND resource_id = ?
                   AND status = ?
                   AND (expires_at IS NULL OR expires_at > NOW())
                   AND (max_views IS NULL OR view_count < max_views)
                 ORDER BY created_at DESC
                 LIMIT 1`;
    const result = await query(sql, [userId, resourceType, resourceId, ShareLinkStatus.ACTIVE]);
    return result[0] || null;
};

const countActiveShareLinksByUser = async (userId) => {
    if (!userId) return 0;

    const sql = `SELECT COUNT(*) AS total
                 FROM share_links
                 WHERE shared_by = ?
                   AND status = ?
                   AND (expires_at IS NULL OR expires_at > NOW())`;
    const result = await query(sql, [userId, ShareLinkStatus.ACTIVE]);
    return Number(result[0]?.total || 0);
};

const createShareLink = async ({
    shareToken,
    resourceType,
    resourceId,
    userId,
    expiresAt = null,
    maxViews = null,
    title = null,
}) => {
    if (!shareToken) throw new Error("shareToken is required to create a share link.");
    if (!resourceType) throw new Error("resourceType is required to create a share link.");
    if (!resourceId) throw new Error("resourceId is required to create a share link.");
    if (!userId) throw new Error("userId is required to create a share link.");

    const shareId = uuidv4();

    const sql = `INSERT INTO share_links
                    (share_id, share_token, resource_type, resource_id, shared_by, expires_at, max_views, title)
                 VALUES (?,?,?,?,?,?,?,?)`;
    await query(sql, [shareId, shareToken, resourceType, resourceId, userId, expiresAt, maxViews, title]);

    return getShareLinkById(shareId);
};

/**
 * Revoke is scoped by owner in the WHERE clause rather than checked beforehand,
 * so there is no window where another request could flip ownership in between.
 * Admins pass `allowAnyOwner` to moderate abusive links.
 */
const revokeShareLink = async (shareId, userId, { allowAnyOwner = false } = {}) => {
    if (!shareId) throw new Error("shareId is required to revoke a share link.");
    if (!allowAnyOwner && !userId) throw new Error("userId is required to revoke a share link.");

    const sql = allowAnyOwner
        ? `UPDATE share_links SET status = ? WHERE share_id = ?`
        : `UPDATE share_links SET status = ? WHERE share_id = ? AND shared_by = ?`;
    const params = allowAnyOwner
        ? [ShareLinkStatus.REVOKED, shareId]
        : [ShareLinkStatus.REVOKED, shareId, userId];

    const result = await query(sql, params);
    return result.affectedRows > 0;
};

/**
 * Owner's "My shared links" list, with each resource's current title resolved
 * so a link never renders as a bare UUID. Titles are joined per type because
 * resource_id points at five different tables.
 */
const getShareLinksByUser = async (userId, { status = null } = {}) => {
    if (!userId) throw new Error("userId is required to list share links.");

    const params = [userId];
    let statusFilter = "";
    if (status) {
        statusFilter = " AND sl.status = ?";
        params.push(status);
    }

    const sql = `SELECT
                    sl.*,
                    COALESCE(ap.paper_title, pg.paper_group_title, pc.paper_category_title,
                             attempt_paper.paper_title, q.question_text) AS resource_title,
                    COALESCE(attempt_paper.paper_title, ap.paper_title, question_paper.paper_title) AS paper_title
                 FROM share_links sl
                 LEFT JOIN academic_papers ap
                    ON sl.resource_type = 'paper' AND ap.paper_id = sl.resource_id
                 LEFT JOIN paper_groups pg
                    ON sl.resource_type = 'paper_group' AND pg.paper_group_id = sl.resource_id
                 LEFT JOIN paper_categories pc
                    ON sl.resource_type = 'paper_category' AND pc.paper_category_id = sl.resource_id
                 LEFT JOIN questions q
                    ON sl.resource_type = 'question' AND q.question_id = sl.resource_id
                 LEFT JOIN academic_papers question_paper
                    ON sl.resource_type = 'question' AND question_paper.paper_id = q.paper_id
                 LEFT JOIN user_paper_attempts upa
                    ON sl.resource_type = 'attempt' AND upa.attempt_id = sl.resource_id
                 LEFT JOIN academic_papers attempt_paper
                    ON sl.resource_type = 'attempt' AND attempt_paper.paper_id = upa.paper_id
                 WHERE sl.shared_by = ?${statusFilter}
                 ORDER BY sl.created_at DESC`;

    return query(sql, params);
};

/**
 * Record one view and bump the counters.
 *
 * The counter update carries the `max_views` test in its own WHERE clause, so
 * the cap is applied atomically: two simultaneous opens of a link with one view
 * left can never both succeed. `affectedRows === 0` means the cap was already
 * spent, and the caller turns that into a "view limit reached" page.
 *
 * The whole thing is one transaction so a link can never be counted without its
 * visit row, or vice versa. Repeat opens by the same fingerprint inside the
 * dedupe window still count as a view but do not add a visit row or raise
 * `unique_view_count`.
 */
const recordShareLinkView = async ({
    shareId,
    visitorUserId = null,
    visitorFingerprint = null,
    referrer = null,
}) => {
    if (!shareId) throw new Error("shareId is required to record a share view.");

    return withTransaction(async (connection) => {
        let isUniqueVisit = true;

        if (visitorFingerprint) {
            const [recent] = await connection.query(
                `SELECT visit_id FROM share_link_visits
                 WHERE share_id = ?
                   AND visitor_fingerprint = ?
                   AND event_type = ?
                   AND created_at > (NOW() - INTERVAL ? MINUTE)
                 LIMIT 1`,
                [shareId, visitorFingerprint, ShareVisitEventTypes.VIEW, SHARE_LIMITS.VISIT_DEDUPE_WINDOW_MINUTES]
            );
            isUniqueVisit = recent.length === 0;
        }

        const [update] = await connection.query(
            `UPDATE share_links
             SET view_count = view_count + 1,
                 unique_view_count = unique_view_count + ?,
                 last_viewed_at = NOW()
             WHERE share_id = ?
               AND status = ?
               AND (expires_at IS NULL OR expires_at > NOW())
               AND (max_views IS NULL OR view_count < max_views)`,
            [isUniqueVisit ? 1 : 0, shareId, ShareLinkStatus.ACTIVE]
        );

        if (update.affectedRows === 0) {
            return { allowed: false, isUniqueVisit: false };
        }

        if (isUniqueVisit) {
            await connection.query(
                `INSERT INTO share_link_visits
                    (visit_id, share_id, visitor_user_id, visitor_fingerprint, referrer, event_type)
                 VALUES (?,?,?,?,?,?)`,
                [uuidv4(), shareId, visitorUserId, visitorFingerprint, referrer, ShareVisitEventTypes.VIEW]
            );
        }

        const [rows] = await connection.query(
            `SELECT view_count, unique_view_count, max_views FROM share_links WHERE share_id = ?`,
            [shareId]
        );

        return { allowed: true, isUniqueVisit, ...(rows[0] || {}) };
    });
};

/**
 * Attribute a signup or purchase back to the link that produced it.
 * Nothing consumes this yet — it is the substrate for referral rewards, so the
 * history exists on the day that feature is turned on rather than starting from
 * zero.
 */
const recordShareConversion = async ({ shareToken, visitorUserId, eventType }) => {
    if (!shareToken || !visitorUserId) return null;
    if (![ShareVisitEventTypes.SIGNUP, ShareVisitEventTypes.PURCHASE].includes(eventType)) {
        throw new Error(`unsupported share conversion event: ${eventType}`);
    }

    const shareLink = await getShareLinkByToken(shareToken);
    if (!shareLink) return null;

    // Self-referral is not a conversion.
    if (shareLink.shared_by === visitorUserId) return null;

    // One conversion of each kind per referred user, so a re-signup or a second
    // purchase can never be double counted later.
    const existing = await query(
        `SELECT visit_id FROM share_link_visits
         WHERE share_id = ? AND visitor_user_id = ? AND event_type = ?
         LIMIT 1`,
        [shareLink.share_id, visitorUserId, eventType]
    );
    if (existing.length) return null;

    await query(
        `INSERT INTO share_link_visits (visit_id, share_id, visitor_user_id, event_type)
         VALUES (?,?,?,?)`,
        [uuidv4(), shareLink.share_id, visitorUserId, eventType]
    );

    return { share_id: shareLink.share_id, shared_by: shareLink.shared_by, event_type: eventType };
};

const getShareLinkStats = async (shareId, userId) => {
    if (!shareId) throw new Error("shareId is required to get share link stats.");

    const sql = `SELECT
                    sl.share_id,
                    sl.view_count,
                    sl.unique_view_count,
                    sl.last_viewed_at,
                    SUM(CASE WHEN v.event_type = 'signup' THEN 1 ELSE 0 END)   AS signup_count,
                    SUM(CASE WHEN v.event_type = 'purchase' THEN 1 ELSE 0 END) AS purchase_count
                 FROM share_links sl
                 LEFT JOIN share_link_visits v ON v.share_id = sl.share_id
                 WHERE sl.share_id = ? AND sl.shared_by = ?
                 GROUP BY sl.share_id, sl.view_count, sl.unique_view_count, sl.last_viewed_at`;
    const result = await query(sql, [shareId, userId]);
    return result[0] || null;
};

export const shareLinksDao = {
    getShareLinkByToken,
    getShareLinkById,
    getActiveShareLinkForResource,
    countActiveShareLinksByUser,
    createShareLink,
    revokeShareLink,
    getShareLinksByUser,
    recordShareLinkView,
    recordShareConversion,
    getShareLinkStats,
};
