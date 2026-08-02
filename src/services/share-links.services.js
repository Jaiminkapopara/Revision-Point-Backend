import { shareLinksDao } from "../dao/share-links.dao.js";
import { shareResourcesDao } from "../dao/share-resources.dao.js";
import { userPaperGroupAccessDao } from "../dao/user-paper-group-access.dao.js";
import {
    ShareResourceTypes,
    SHARE_RESOURCE_TYPE_VALUES,
    ShareLinkStatus,
    ShareUnavailableReasons,
} from "../enum/shareResourceTypes.enum.js";
import { SHARE_LIMITS, SHARE_SIGNED_URL_TTL_SECONDS } from "../constant/shareConstants.js";
import { generateShareToken, isValidShareToken, buildVisitorFingerprint } from "../utils/shareToken.util.js";
import { generateSignedUrl } from "./aws/s3.service.js";
import envKeys from "../config/env.config.js";
import { Roles } from "../enum/roles.enum.js";
import logger from "../utils/logger.util.js";

// -----------------------------------------------------------------------------
// Small helpers
// -----------------------------------------------------------------------------

/** Frontend route segment for a paper category type. */
const PAPER_TYPE_ROUTES = {
    past_paper: "papers",
    mock: "mock-papers",
    assessment: "assessment-papers",
};

const routeSegmentForPaperType = (paperType) => PAPER_TYPE_ROUTES[paperType] || "papers";

/**
 * Image columns are inconsistent across this schema: some hold a full CDN URL,
 * others an S3 object key. Sign only the keys, and never let a signing failure
 * take down the page — a share preview without a picture still converts.
 */
const resolveImageUrl = async (value) => {
    if (!value || typeof value !== "string") return null;
    if (/^https?:\/\//i.test(value)) return value;

    try {
        return await generateSignedUrl(envKeys.S3_BUCKET_NAME, value, SHARE_SIGNED_URL_TTL_SECONDS);
    } catch (error) {
        logger.error("Failed to sign share image url", { key: value, message: error?.message });
        return null;
    }
};

/** topic_ids is a JSON column; mysql2 may hand it back parsed or as a string. */
const parseJsonArray = (value) => {
    if (Array.isArray(value)) return value;
    if (typeof value !== "string" || !value.trim()) return [];
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const truncate = (value, length) => {
    if (typeof value !== "string") return null;
    const clean = value.trim();
    if (!clean) return null;
    return clean.length > length ? `${clean.slice(0, length - 1)}…` : clean;
};

/**
 * A public-safe name for a user: first name plus a last initial, or the
 * username. Deliberately narrow — a share page is public, and the full surname
 * and the email address have no business being on it.
 */
const buildDisplayName = ({ firstName, lastName, userName }) => {
    const first = (firstName || "").trim();
    const last = (lastName || "").trim();
    if (first) return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
    return (userName || "").trim() || "A Revision Point user";
};

/** The share_links join aliases the user columns to avoid clashing with the link's own. */
const buildSharerName = (link) =>
    buildDisplayName({
        firstName: link?.shared_by_first_name,
        lastName: link?.shared_by_last_name,
        userName: link?.shared_by_user_name,
    });

/**
 * Whether a paper is free to practise, for the purposes of a PUBLIC page.
 *
 * Three signals disagree in this codebase and each is read somewhere:
 *   - `academic_papers.is_premium`
 *   - `academic_papers.price`
 *   - `paper_groups.price`   (what a purchase actually grants access to)
 *
 * The paper list treats a row as locked only when `is_premium AND ap.price > 0`,
 * while `user-access-paper.middleware.js` gates on the GROUP price alone. Live
 * data has papers with `is_premium = 0` and `ap.price = 0` sitting inside a £10
 * group — read one way those are free, read the other they are paid.
 *
 * A share link is public, so this resolves the disagreement conservatively:
 * free only when NOTHING about the paper is priced or flagged. Getting this
 * wrong toward "premium" costs a stranger three preview questions; wrong toward
 * "free" hands out a paid paper to anyone with the URL.
 */
const isPaperFree = ({ is_premium, paper_price, paper_group_price }) => {
    if (Number(paper_price || 0) > 0) return false;
    if (Number(paper_group_price || 0) > 0) return false;
    return Number(is_premium) === 0;
};

/**
 * Does this viewer already own the group a paper belongs to?
 * Admins are treated as owning everything so they can QA a live share link.
 */
const resolveGroupAccess = async (viewerId, isAdmin, paperGroupId) => {
    if (isAdmin) return true;
    if (!viewerId || !paperGroupId) return false;

    try {
        const access = await userPaperGroupAccessDao.getUserPaperGroupAccessByPaperGroupId(paperGroupId, viewerId);
        return Boolean(access);
    } catch (error) {
        logger.error("Failed to resolve share viewer access", { paperGroupId, message: error?.message });
        return false;
    }
};

/**
 * The single rule for revealing correct answers, hints and worked solutions on
 * a public page: you must be signed in AND the paper must be free or already
 * yours. Anonymous visitors never see an answer, even on a free paper — that is
 * the sign-up incentive, and it means a leaked link is worth nothing.
 */
const canRevealAnswers = ({ viewerId, isFree, hasAccess }) => Boolean(viewerId) && (isFree || hasAccess);

// -----------------------------------------------------------------------------
// Question mapping
// -----------------------------------------------------------------------------

/**
 * DB row -> public question. Mirrors the field names <QuestionCard> already
 * uses so the share page can render with the same mental model.
 *
 * `includeAnswers` gates the same thing twice on purpose. The DAO was told not
 * to SELECT the answer columns, so `row` has nothing to leak; this function
 * then also refuses to emit those keys. Either lock alone would do — together
 * they mean a future edit has to defeat both to expose an answer.
 *
 * The `false` branch still emits `hint`/`solutionText`/`solutionImage` as null
 * and blanks as bare sequence numbers, so the client renders one stable shape
 * and never has to guess whether a missing key means "locked" or "none".
 */
const buildPublicQuestion = async (row, { includeAnswers }) => {
    const options = parseJsonArray(row.options);
    const blanks = parseJsonArray(row.blanks);

    const question = {
        questionId: row.question_id,
        questionText: row.question_text,
        questionType: row.question_type,
        questionFormat: row.question_image ? "image" : "text",
        questionImage: await resolveImageUrl(row.question_image),
        questionLevel: row.difficulty_level,
        marks: row.marks,
        timeLimit: row.time_limit,
        paperId: row.paper_id,
        topics: parseJsonArray(row.topic_ids),
        equation: await resolveImageUrl(row.equation_image),
        blankCount: Number(row.blank_count || blanks.length || 0),
    };

    question.options = await Promise.all(
        options.map(async (option, index) => {
            const mapped = {
                optionId: option.option_id,
                label: String.fromCharCode(65 + index),
                format: option.option_image ? "image" : "text",
                text: option.option_image ? null : option.option_text,
                image: await resolveImageUrl(option.option_image),
            };
            if (includeAnswers) mapped.isCorrect = Number(option.is_correct) === 1;
            return mapped;
        })
    );

    if (includeAnswers) {
        question.blanks = blanks.map((blank) => ({
            answerId: blank.answer_id,
            answerText: blank.answer_text,
            sequenceNumber: blank.sequence_number,
        }));
        question.hint = row.hint_text || null;
        question.solutionText = row.solution_text || null;
        question.solutionImage = await resolveImageUrl(row.solution_image);
    } else {
        // Shape stays stable for the client; the values simply are not there.
        question.blanks = blanks.map((blank) => ({ sequenceNumber: blank.sequence_number }));
        question.hint = null;
        question.solutionText = null;
        question.solutionImage = null;
    }

    return question;
};

// -----------------------------------------------------------------------------
// Per-resource payload builders
// -----------------------------------------------------------------------------

const buildPaperPayload = async (resourceId, { viewerId, isAdmin }) => {
    const paper = await shareResourcesDao.getPaperForShare(resourceId);

    // An inactive paper, group or category has been pulled from the product;
    // an old share link must not keep it alive.
    if (!paper) return null;
    if (paper.status !== "active") return null;
    if (paper.paper_group_status && paper.paper_group_status !== "active") return null;
    if (paper.paper_category_status && paper.paper_category_status !== "active") return null;

    const isFree = isPaperFree(paper);
    const hasAccess = await resolveGroupAccess(viewerId, isAdmin, paper.paper_group_id);
    const includeAnswers = canRevealAnswers({ viewerId, isFree, hasAccess });
    const unlockedAll = isFree || hasAccess;

    const questionCount = Number(paper.question_count || 0);
    const questionLimit = unlockedAll ? null : SHARE_LIMITS.PREVIEW_QUESTION_COUNT;

    const questionRows = await shareResourcesDao.getPaperQuestionsForShare(paper.paper_id, {
        limit: questionLimit,
        includeAnswers,
    });

    const questions = await Promise.all(questionRows.map((row) => buildPublicQuestion(row, { includeAnswers })));

    return {
        resourceType: ShareResourceTypes.PAPER,
        access: {
            isFree,
            hasAccess,
            unlockedAll,
            answersVisible: includeAnswers,
            // Why the answers are hidden, so the UI can prompt the right action.
            answerLockReason: includeAnswers ? null : viewerId ? "purchase_required" : "sign_in_required",
        },
        paper: {
            paperId: paper.paper_id,
            title: paper.paper_title,
            description: paper.paper_description,
            difficultyLevel: paper.difficulty_level,
            durationSeconds: paper.duration,
            totalMarks: paper.total_marks,
            paperYear: paper.paper_year,
            isPremium: Number(paper.is_premium) === 1,
            price: paper.paper_price,
            groupPrice: paper.paper_group_price,
            imageUrl: await resolveImageUrl(paper.paper_image_path),
            boardName: paper.board_name,
            schoolName: paper.school_name,
            subjectName: paper.subject_name,
            paperGroupId: paper.paper_group_id,
            paperGroupTitle: paper.paper_group_title,
            paperCategoryId: paper.paper_category_id,
            paperCategoryTitle: paper.paper_category_title,
            paperType: paper.paper_type,
            ageGroup: paper.age_group,
            questionCount,
            lockedQuestionCount: Math.max(questionCount - questions.length, 0),
        },
        questions,
        appPath: `/${routeSegmentForPaperType(paper.paper_type)}/${paper.paper_category_id}/${paper.paper_group_id}/${paper.paper_id}`,
    };
};

const buildQuestionPayload = async (resourceId, { viewerId, isAdmin }) => {
    // Read the question twice-safe: fetch without answers first so we can decide
    // access from real paper data before anything sensitive is selected.
    const context = await shareResourcesDao.getQuestionForShare(resourceId, { includeAnswers: false });

    if (!context) return null;
    if (context.status !== "active") return null;
    if (context.paper_status && context.paper_status !== "active") return null;

    const isFree = isPaperFree({
        is_premium: context.is_premium,
        paper_price: context.paper_price,
        paper_group_price: context.paper_group_price,
    });
    const hasAccess = await resolveGroupAccess(viewerId, isAdmin, context.paper_group_id);
    const includeAnswers = canRevealAnswers({ viewerId, isFree, hasAccess });

    const row = includeAnswers
        ? await shareResourcesDao.getQuestionForShare(resourceId, { includeAnswers: true })
        : context;

    const question = await buildPublicQuestion(row, { includeAnswers });

    return {
        resourceType: ShareResourceTypes.QUESTION,
        access: {
            isFree,
            hasAccess,
            unlockedAll: includeAnswers,
            answersVisible: includeAnswers,
            answerLockReason: includeAnswers ? null : viewerId ? "purchase_required" : "sign_in_required",
        },
        question,
        paper: {
            paperId: context.paper_id,
            title: context.paper_title,
            isPremium: Number(context.is_premium) === 1,
            price: context.paper_price,
            paperGroupId: context.paper_group_id,
            paperGroupTitle: context.paper_group_title,
            paperCategoryId: context.paper_category_id,
            paperCategoryTitle: context.paper_category_title,
            paperType: context.paper_type,
            subjectName: context.subject_name,
        },
        appPath: `/${routeSegmentForPaperType(context.paper_type)}/${context.paper_category_id}/${context.paper_group_id}/${context.paper_id}`,
    };
};

const buildPaperGroupPayload = async (resourceId, { viewerId, isAdmin }) => {
    const group = await shareResourcesDao.getPaperGroupForShare(resourceId);

    if (!group) return null;
    if (group.status !== "active") return null;
    if (group.paper_category_status && group.paper_category_status !== "active") return null;

    const hasAccess = await resolveGroupAccess(viewerId, isAdmin, group.paper_group_id);
    const paperRows = await shareResourcesDao.getPaperGroupPapersForShare(
        group.paper_group_id,
        SHARE_LIMITS.PREVIEW_PAPER_COUNT
    );

    const groupPrice = group.price;
    const papers = paperRows.map((paper) => {
        const free = isPaperFree({
            is_premium: paper.is_premium,
            paper_price: paper.paper_price,
            paper_group_price: groupPrice,
        });
        return {
            paperId: paper.paper_id,
            title: paper.paper_title,
            description: truncate(paper.paper_description, 180),
            difficultyLevel: paper.difficulty_level,
            durationSeconds: paper.duration,
            totalMarks: paper.total_marks,
            questionCount: Number(paper.question_count || 0),
            price: paper.paper_price,
            isFree: free,
            isLocked: !free && !hasAccess,
        };
    });

    const paperCount = Number(group.paper_count || 0);

    return {
        resourceType: ShareResourceTypes.PAPER_GROUP,
        access: { hasAccess, unlockedAll: hasAccess },
        paperGroup: {
            paperGroupId: group.paper_group_id,
            title: group.paper_group_title,
            description: group.paper_group_description,
            imageUrl: await resolveImageUrl(group.paper_group_image_path),
            price: groupPrice,
            subjectName: group.subject_name,
            paperCategoryId: group.paper_category_id,
            paperCategoryTitle: group.paper_category_title,
            paperType: group.paper_type,
            ageGroup: group.age_group,
            paperCount,
            hiddenPaperCount: Math.max(paperCount - papers.length, 0),
        },
        papers,
        appPath: `/${routeSegmentForPaperType(group.paper_type)}/${group.paper_category_id}/${group.paper_group_id}`,
    };
};

const buildPaperCategoryPayload = async (resourceId) => {
    const category = await shareResourcesDao.getPaperCategoryForShare(resourceId);

    if (!category) return null;
    if (category.status !== "active") return null;

    const groupRows = await shareResourcesDao.getPaperCategoryGroupsForShare(
        category.paper_category_id,
        SHARE_LIMITS.PREVIEW_GROUP_COUNT
    );

    const groups = await Promise.all(
        groupRows.map(async (group) => ({
            paperGroupId: group.paper_group_id,
            title: group.paper_group_title,
            description: truncate(group.paper_group_description, 180),
            imageUrl: await resolveImageUrl(group.paper_group_image_path),
            price: group.price,
            subjectName: group.subject_name,
            paperCount: Number(group.paper_count || 0),
        }))
    );

    const groupCount = Number(category.group_count || 0);

    return {
        resourceType: ShareResourceTypes.PAPER_CATEGORY,
        access: { unlockedAll: true },
        paperCategory: {
            paperCategoryId: category.paper_category_id,
            title: category.paper_category_title,
            description: category.paper_category_description,
            paperType: category.paper_type,
            ageGroup: category.age_group,
            groupCount,
            hiddenGroupCount: Math.max(groupCount - groups.length, 0),
        },
        paperGroups: groups,
        appPath: `/${routeSegmentForPaperType(category.paper_type)}/${category.paper_category_id}`,
    };
};

const buildAttemptPayload = async (resourceId, { viewerId, isAdmin }) => {
    const attempt = await shareResourcesDao.getAttemptForShare(resourceId);

    if (!attempt) return null;
    if (attempt.paper_status && attempt.paper_status !== "active") return null;

    const [score, topics, hasAccess] = await Promise.all([
        shareResourcesDao.getAttemptScoreForShare(attempt.attempt_id, attempt.paper_id),
        shareResourcesDao.getAttemptTopicBreakdownForShare(attempt.attempt_id),
        // So a viewer who already owns the paper is invited to open it rather
        // than being told to buy something they have.
        resolveGroupAccess(viewerId, isAdmin, attempt.paper_group_id),
    ]);

    const totalMarks = Number(score?.total_marks || attempt.total_marks || 0);
    const scoredMarks = Number(score?.scored_marks || 0);
    const totalQuestions = Number(score?.total_questions || 0);
    const correctCount = Number(score?.correct_count || 0);

    return {
        resourceType: ShareResourceTypes.ATTEMPT,
        access: {
            unlockedAll: true,
            hasAccess,
            isFree: isPaperFree({
                is_premium: attempt.is_premium,
                paper_price: attempt.paper_price,
                paper_group_price: attempt.paper_group_price,
            }),
            isOwner: Boolean(viewerId) && viewerId === attempt.user_id,
        },
        attempt: {
            attemptId: attempt.attempt_id,
            attemptedAt: attempt.created_at,
            // The scorer's display name only — the result card is public.
            scoredBy: buildDisplayName({
                firstName: attempt.first_name,
                lastName: attempt.last_name,
                userName: attempt.user_name,
            }),
            totalQuestions,
            answeredQuestions: Number(score?.answered_questions || 0),
            correctCount,
            incorrectCount: Math.max(Number(score?.answered_questions || 0) - correctCount, 0),
            totalMarks,
            scoredMarks,
            percentage: totalMarks > 0 ? Math.round((scoredMarks / totalMarks) * 100) : 0,
            totalTimeSeconds: Number(score?.total_time_sec || 0),
            topicBreakdown: (topics || []).map((topic) => ({
                topicName: topic.topic_name,
                questionsInTopic: Number(topic.questions_in_topic || 0),
                correctInTopic: Number(topic.correct_in_topic || 0),
                percentage: Number(topic.pct_correct || 0),
            })),
        },
        paper: {
            paperId: attempt.paper_id,
            title: attempt.paper_title,
            difficultyLevel: attempt.difficulty_level,
            isPremium: Number(attempt.is_premium) === 1,
            price: attempt.paper_price,
            paperGroupId: attempt.paper_group_id,
            paperGroupTitle: attempt.paper_group_title,
            paperCategoryId: attempt.paper_category_id,
            paperType: attempt.paper_type,
            subjectName: attempt.subject_name,
        },
        // Where a visitor should land to take the same paper themselves.
        appPath: `/${routeSegmentForPaperType(attempt.paper_type)}/${attempt.paper_category_id}/${attempt.paper_group_id}/${attempt.paper_id}`,
    };
};

const PAYLOAD_BUILDERS = {
    [ShareResourceTypes.PAPER]: buildPaperPayload,
    [ShareResourceTypes.QUESTION]: buildQuestionPayload,
    [ShareResourceTypes.PAPER_GROUP]: buildPaperGroupPayload,
    [ShareResourceTypes.PAPER_CATEGORY]: buildPaperCategoryPayload,
    [ShareResourceTypes.ATTEMPT]: buildAttemptPayload,
};

// -----------------------------------------------------------------------------
// Create
// -----------------------------------------------------------------------------

/**
 * Confirm the resource exists, is live, and that this user is allowed to share
 * it. Anyone may share a paper/group/category/question — those pages are
 * marketing surfaces and reveal nothing paid. An attempt is personal, so only
 * its owner (or an admin) may publish it.
 *
 * @returns {Promise<{ok: boolean, message?: string, statusCode?: number, title?: string}>}
 */
const validateShareTarget = async ({ resourceType, resourceId, userId, isAdmin }) => {
    switch (resourceType) {
        case ShareResourceTypes.PAPER: {
            const paper = await shareResourcesDao.getPaperForShare(resourceId);
            if (!paper || paper.status !== "active") {
                return { ok: false, statusCode: 404, message: "This paper is not available to share." };
            }
            return { ok: true, title: paper.paper_title };
        }
        case ShareResourceTypes.QUESTION: {
            const question = await shareResourcesDao.getQuestionForShare(resourceId, { includeAnswers: false });
            if (!question || question.status !== "active") {
                return { ok: false, statusCode: 404, message: "This question is not available to share." };
            }
            return { ok: true, title: truncate(question.question_text, SHARE_LIMITS.MAX_TITLE_LENGTH) || "Question" };
        }
        case ShareResourceTypes.PAPER_GROUP: {
            const group = await shareResourcesDao.getPaperGroupForShare(resourceId);
            if (!group || group.status !== "active") {
                return { ok: false, statusCode: 404, message: "This paper pack is not available to share." };
            }
            return { ok: true, title: group.paper_group_title };
        }
        case ShareResourceTypes.PAPER_CATEGORY: {
            const category = await shareResourcesDao.getPaperCategoryForShare(resourceId);
            if (!category || category.status !== "active") {
                return { ok: false, statusCode: 404, message: "This category is not available to share." };
            }
            return { ok: true, title: category.paper_category_title };
        }
        case ShareResourceTypes.ATTEMPT: {
            const attempt = await shareResourcesDao.getAttemptForShare(resourceId);
            if (!attempt) {
                return { ok: false, statusCode: 404, message: "This result is not available to share." };
            }
            if (!isAdmin && attempt.user_id !== userId) {
                return { ok: false, statusCode: 403, message: "You can only share your own result." };
            }
            return { ok: true, title: attempt.paper_title };
        }
        default:
            return { ok: false, statusCode: 400, message: "Unsupported share type." };
    }
};

const parseExpiry = (expiresInDays) => {
    if (expiresInDays === undefined || expiresInDays === null || expiresInDays === "") return { ok: true, value: null };

    const days = Number(expiresInDays);
    if (!Number.isFinite(days) || !Number.isInteger(days) || days <= 0 || days > SHARE_LIMITS.MAX_EXPIRY_DAYS) {
        return { ok: false, message: `Expiry must be a whole number of days between 1 and ${SHARE_LIMITS.MAX_EXPIRY_DAYS}.` };
    }

    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    // MySQL DATETIME wants 'YYYY-MM-DD HH:MM:SS', and the column is naive, so
    // store UTC to match NOW() on a UTC-configured server.
    return { ok: true, value: expiresAt.toISOString().slice(0, 19).replace("T", " ") };
};

const parseMaxViews = (maxViews) => {
    if (maxViews === undefined || maxViews === null || maxViews === "") return { ok: true, value: null };

    const views = Number(maxViews);
    if (!Number.isFinite(views) || !Number.isInteger(views) || views <= 0 || views > SHARE_LIMITS.MAX_VIEW_LIMIT) {
        return { ok: false, message: `View limit must be a whole number between 1 and ${SHARE_LIMITS.MAX_VIEW_LIMIT}.` };
    }
    return { ok: true, value: views };
};

/**
 * Create (or hand back) a share link.
 *
 * Returns a plain result object rather than throwing, because this project's
 * global error handler rewrites every thrown error to a 500 — a 403 has to be
 * returned, not raised.
 */
const createShareLink = async (req) => {
    const userId = req.user?.user_id;
    const isAdmin = req.user?.user_type === Roles.ADMIN;

    if (!userId) {
        return { ok: false, statusCode: 401, message: "Sign in to create a share link." };
    }

    const resourceType = String(req.body?.resource_type || "").trim();
    const resourceId = String(req.body?.resource_id || "").trim();

    if (!SHARE_RESOURCE_TYPE_VALUES.includes(resourceType)) {
        return {
            ok: false,
            statusCode: 400,
            message: `resource_type must be one of: ${SHARE_RESOURCE_TYPE_VALUES.join(", ")}.`,
        };
    }
    if (!resourceId) {
        return { ok: false, statusCode: 400, message: "resource_id is required." };
    }

    const expiry = parseExpiry(req.body?.expires_in_days);
    if (!expiry.ok) return { ok: false, statusCode: 400, message: expiry.message };

    const views = parseMaxViews(req.body?.max_views);
    if (!views.ok) return { ok: false, statusCode: 400, message: views.message };

    const target = await validateShareTarget({ resourceType, resourceId, userId, isAdmin });
    if (!target.ok) return target;

    // Reuse the link the user already has for this resource when they have not
    // asked for different limits. Re-sharing the same paper should produce the
    // same URL, not a new one each time.
    const wantsCustomLimits = expiry.value !== null || views.value !== null;
    if (!wantsCustomLimits) {
        const existing = await shareLinksDao.getActiveShareLinkForResource(userId, resourceType, resourceId);
        if (existing) {
            return { ok: true, created: false, shareLink: presentShareLink(existing, target.title) };
        }
    }

    const activeCount = await shareLinksDao.countActiveShareLinksByUser(userId);
    if (activeCount >= SHARE_LIMITS.MAX_ACTIVE_LINKS_PER_USER) {
        return {
            ok: false,
            statusCode: 429,
            message: `You have reached the limit of ${SHARE_LIMITS.MAX_ACTIVE_LINKS_PER_USER} active share links. Revoke a few and try again.`,
        };
    }

    const title = truncate(req.body?.title, SHARE_LIMITS.MAX_TITLE_LENGTH) || target.title || null;

    // uq_share_token makes a collision a hard error rather than a silent
    // overwrite; retry a couple of times so a 1-in-2^96 event is not a 500.
    let created = null;
    let lastError = null;
    for (let attempt = 0; attempt < 3 && !created; attempt += 1) {
        try {
            created = await shareLinksDao.createShareLink({
                shareToken: generateShareToken(),
                resourceType,
                resourceId,
                userId,
                expiresAt: expiry.value,
                maxViews: views.value,
                title,
            });
        } catch (error) {
            if (error?.code !== "ER_DUP_ENTRY") throw error;
            lastError = error;
        }
    }

    if (!created) throw lastError || new Error("Failed to create share link.");

    return { ok: true, created: true, shareLink: presentShareLink(created, title) };
};

// -----------------------------------------------------------------------------
// Presentation
// -----------------------------------------------------------------------------

/**
 * Owner-facing view of a link. `sharePath` is relative on purpose: the frontend
 * turns it into an absolute URL from its own origin, so the backend never needs
 * to know which domain it is being consumed from.
 */
const presentShareLink = (row, resolvedTitle = null) => ({
    shareId: row.share_id,
    shareToken: row.share_token,
    sharePath: `/s/${row.share_token}`,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    title: resolvedTitle || row.title || null,
    status: row.status,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    maxViews: row.max_views,
    viewCount: Number(row.view_count || 0),
    uniqueViewCount: Number(row.unique_view_count || 0),
    lastViewedAt: row.last_viewed_at,
});

// -----------------------------------------------------------------------------
// Resolve (public)
// -----------------------------------------------------------------------------

const unavailable = (reason) => ({ ok: false, available: false, reason });

/**
 * Public resolution of a token into a redacted preview.
 *
 * Reads only — it never bumps a counter. Metadata crawlers (WhatsApp, X,
 * Google) and Next.js server renders both hit this endpoint, and none of them
 * are a human opening the link. `recordShareView` is the call that counts, and
 * the browser makes it after hydration.
 */
const resolveShareLink = async (req) => {
    const token = req.params?.token;

    if (!isValidShareToken(token)) return unavailable(ShareUnavailableReasons.NOT_FOUND);

    const link = await shareLinksDao.getShareLinkByToken(token);
    if (!link) return unavailable(ShareUnavailableReasons.NOT_FOUND);
    if (link.status === ShareLinkStatus.REVOKED) return unavailable(ShareUnavailableReasons.REVOKED);
    if (link.expires_at && new Date(link.expires_at).getTime() <= Date.now()) {
        return unavailable(ShareUnavailableReasons.EXPIRED);
    }
    if (link.max_views !== null && Number(link.view_count) >= Number(link.max_views)) {
        return unavailable(ShareUnavailableReasons.VIEW_LIMIT_REACHED);
    }

    const viewerId = req.user?.user_id || null;
    const isAdmin = req.user?.user_type === Roles.ADMIN;

    const builder = PAYLOAD_BUILDERS[link.resource_type];
    if (!builder) return unavailable(ShareUnavailableReasons.RESOURCE_UNAVAILABLE);

    const payload = await builder(link.resource_id, { viewerId, isAdmin });
    if (!payload) return unavailable(ShareUnavailableReasons.RESOURCE_UNAVAILABLE);

    return {
        ok: true,
        available: true,
        share: {
            shareToken: link.share_token,
            resourceType: link.resource_type,
            sharedAt: link.created_at,
            sharedByName: link.shared_by ? buildSharerName(link) : null,
            isOwnLink: Boolean(viewerId) && viewerId === link.shared_by,
            expiresAt: link.expires_at,
        },
        viewer: {
            isAuthenticated: Boolean(viewerId),
        },
        ...payload,
    };
};

/**
 * Count a real human opening the link. Separate from resolution so crawler
 * unfurls and server renders do not inflate anyone's numbers.
 *
 * Note `max_views` is a convenience for the owner, not an access control: the
 * protection that matters is that the payload itself is already redacted.
 */
const recordShareView = async (req) => {
    const token = req.params?.token;
    if (!isValidShareToken(token)) return { ok: false, statusCode: 404, message: "Share link not found." };

    const link = await shareLinksDao.getShareLinkByToken(token);
    if (!link) return { ok: false, statusCode: 404, message: "Share link not found." };

    const viewerId = req.user?.user_id || null;

    // Owners checking their own link should not inflate its stats.
    if (viewerId && viewerId === link.shared_by) {
        return { ok: true, counted: false };
    }

    const fingerprint = buildVisitorFingerprint(req.ip, req.headers?.["user-agent"], token);
    const referrer = truncate(req.body?.referrer || req.headers?.referer || null, 500);

    const result = await shareLinksDao.recordShareLinkView({
        shareId: link.share_id,
        visitorUserId: viewerId,
        visitorFingerprint: fingerprint,
        referrer,
    });

    return { ok: true, counted: result.allowed, unique: result.isUniqueVisit };
};

// -----------------------------------------------------------------------------
// Owner management
// -----------------------------------------------------------------------------

const getMyShareLinks = async (req) => {
    const userId = req.user?.user_id;
    if (!userId) return { ok: false, statusCode: 401, message: "Sign in to see your share links." };

    const status = req.query?.status;
    const rows = await shareLinksDao.getShareLinksByUser(userId, {
        status: Object.values(ShareLinkStatus).includes(status) ? status : null,
    });

    const now = Date.now();
    const shareLinks = rows.map((row) => {
        const link = presentShareLink(row, truncate(row.resource_title, SHARE_LIMITS.MAX_TITLE_LENGTH));
        const isExpired = Boolean(row.expires_at) && new Date(row.expires_at).getTime() <= now;
        const isSpent = row.max_views !== null && Number(row.view_count) >= Number(row.max_views);

        return {
            ...link,
            paperTitle: row.paper_title || null,
            // One flag the UI can trust, instead of re-deriving expiry rules.
            isLive: row.status === ShareLinkStatus.ACTIVE && !isExpired && !isSpent,
            isExpired,
            isSpent,
        };
    });

    return { ok: true, shareLinks };
};

const revokeShareLink = async (req) => {
    const userId = req.user?.user_id;
    const isAdmin = req.user?.user_type === Roles.ADMIN;
    const shareId = req.params?.shareId;

    if (!userId) return { ok: false, statusCode: 401, message: "Sign in to manage your share links." };
    if (!shareId) return { ok: false, statusCode: 400, message: "shareId is required." };

    const revoked = await shareLinksDao.revokeShareLink(shareId, userId, { allowAnyOwner: isAdmin });

    if (!revoked) {
        // Same response whether it is missing or someone else's, so this cannot
        // be used to probe for the existence of other people's links.
        return { ok: false, statusCode: 404, message: "Share link not found." };
    }

    return { ok: true };
};

const getShareLinkStats = async (req) => {
    const userId = req.user?.user_id;
    const shareId = req.params?.shareId;

    if (!userId) return { ok: false, statusCode: 401, message: "Sign in to see your share link stats." };
    if (!shareId) return { ok: false, statusCode: 400, message: "shareId is required." };

    const stats = await shareLinksDao.getShareLinkStats(shareId, userId);
    if (!stats) return { ok: false, statusCode: 404, message: "Share link not found." };

    return {
        ok: true,
        stats: {
            shareId: stats.share_id,
            viewCount: Number(stats.view_count || 0),
            uniqueViewCount: Number(stats.unique_view_count || 0),
            signupCount: Number(stats.signup_count || 0),
            purchaseCount: Number(stats.purchase_count || 0),
            lastViewedAt: stats.last_viewed_at,
        },
    };
};

export const shareLinksServices = {
    createShareLink,
    resolveShareLink,
    recordShareView,
    getMyShareLinks,
    revokeShareLink,
    getShareLinkStats,
};
