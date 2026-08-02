-- =============================================================================
-- Sharing: share_links + share_link_visits
-- =============================================================================
-- Run once against the revision_point database (MySQL 8+).
--
-- A share link is a short, unguessable token that maps to ONE resource
-- (paper / question / paper group / category / attempt result). Opening the
-- link never grants entitlement — the public endpoint returns a redacted
-- preview and the normal purchase flow still applies. See
-- src/services/share-links.services.js for the redaction rules.
--
-- share_link_visits exists so we always know who shared what and who converted.
-- Referral rewards are OFF today, but the data needed to switch them on is
-- being collected from day one.
--
-- Safe to re-run: indexes are declared inside CREATE TABLE IF NOT EXISTS rather
-- than as separate CREATE INDEX statements, which MySQL cannot make idempotent.
-- =============================================================================

CREATE TABLE IF NOT EXISTS share_links (
    share_id VARCHAR(255) PRIMARY KEY,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- The public slug that appears in the URL: /s/<share_token>.
    -- High-entropy (>= 96 bits) and stored in plain text on purpose: the payload
    -- behind it is a public preview, and the owner must be able to re-copy the
    -- URL from "My shared links".
    share_token VARCHAR(64) NOT NULL,

    resource_type ENUM('paper', 'question', 'paper_group', 'paper_category', 'attempt') NOT NULL,
    resource_id VARCHAR(255) NOT NULL,

    -- Who created the link. NULL only if the account is later removed.
    shared_by VARCHAR(255) NULL,

    status ENUM('active', 'revoked') NOT NULL DEFAULT 'active',

    -- Optional limits. NULL = no expiry / no view cap.
    expires_at DATETIME NULL,
    max_views INT NULL,

    view_count INT NOT NULL DEFAULT 0,
    unique_view_count INT NOT NULL DEFAULT 0,
    last_viewed_at DATETIME NULL,

    -- Free-text label the owner can set to tell their links apart.
    title VARCHAR(255) NULL,

    CONSTRAINT uq_share_token UNIQUE (share_token),

    -- Carries the hot lookup on create: "does this user already have an active
    -- link for this resource?". Its leftmost column is `shared_by`, so MySQL
    -- also uses it to back the foreign key below instead of adding a second,
    -- redundant index.
    KEY idx_share_links_owner_resource (shared_by, resource_type, resource_id, status),

    -- "every link pointing at this paper", for moderation and analytics.
    KEY idx_share_links_resource (resource_type, resource_id),

    CONSTRAINT fk_share_link_shared_by FOREIGN KEY (shared_by) REFERENCES users(user_id)
);


CREATE TABLE IF NOT EXISTS share_link_visits (
    visit_id VARCHAR(255) PRIMARY KEY,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    share_id VARCHAR(255) NOT NULL,

    -- Set when the viewer happened to be signed in. Anonymous views stay NULL.
    visitor_user_id VARCHAR(255) NULL,

    -- SHA-256 of (ip + user agent + token). Lets us de-duplicate repeat views
    -- and spot abuse without storing a raw IP address.
    visitor_fingerprint VARCHAR(64) NULL,

    referrer VARCHAR(512) NULL,
    event_type ENUM('view', 'signup', 'purchase') NOT NULL DEFAULT 'view',

    -- Visit history for one link, newest first. Leftmost column is `share_id`,
    -- so it also backs fk_share_visit_share.
    KEY idx_share_visits_share (share_id, created_at),

    -- Backs the "has this visitor already been counted in the last N minutes?"
    -- lookup that keeps one person refreshing from inflating unique views.
    KEY idx_share_visits_dedupe (share_id, visitor_fingerprint, created_at),

    CONSTRAINT fk_share_visit_share FOREIGN KEY (share_id) REFERENCES share_links(share_id) ON DELETE CASCADE,
    CONSTRAINT fk_share_visit_user FOREIGN KEY (visitor_user_id) REFERENCES users(user_id)
);
