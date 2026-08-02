import express from 'express';
import authRoutes from './auth.routes.js';
import educationBoardsRoutes from './education-boards.routes.js'
import subjectsRoutes from './subjects.routes.js'
import academicPaperRoutes from './academic-papers.routes.js'
import questionsRoutes from './questions.routes.js'
import questionSolutionsRoutes from './question-solutions.routes.js'
import questionHintsRoutes from './question-hints.routes.js'
import questionEquationsRoutes from './question-equations.routes.js'
import questionTopicsRoutes from './question-topics.routes.js'
import bookmarkPapersRoutes from './user-bookmark-papers.routes.js'
import bookmarkQuestionsRoutes from './user-bookmark-questions.routes.js'
import userRoutes from './user.routes.js'
import standardsRoutes from './standards.routes.js'
import schoolsRoutes from './schools.routes.js'
import paperCategoriesRoutes from './paper-categories.routes.js'
import paperGroupsRoutes from './paper-groups.routes.js'
import revisionCoinsRoutes from './revision-coins.routes.js'
import revisionCoinTransactionsRoutes from './revision-coin-transactions.routes.js'
import purchaseHistoryRoutes from './purchase-history.routes.js'
import paperAccessRoutes from './user-paper-group-access.routes.js'
import academicPaperAccessRoutes from './user-academic-paper-access.routes.js'
import userPaperAttemptsRoutes from './user-paper-attempts.routes.js'
import userQuestionAnswersRoutes from './user-question-answers.routes.js'
import contactsRoutes from './contacts.routes.js'
import shareLinksRoutes from './share-links.routes.js'

const router = express.Router();

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/education-boards', educationBoardsRoutes)
router.use('/subjects', subjectsRoutes)
router.use('/academic-papers', academicPaperRoutes)
router.use('/questions', questionsRoutes)
// question options
// fill_in_blank_answer
router.use('/question-solutions', questionSolutionsRoutes)
// user_question_attempts
router.use('/question-hints', questionHintsRoutes)
router.use('/question-equations', questionEquationsRoutes)
router.use('/question-topics', questionTopicsRoutes)
router.use('/bookmark-papers', bookmarkPapersRoutes)
router.use('/bookmark-questions', bookmarkQuestionsRoutes)
router.use('/standards', standardsRoutes)
router.use('/schools', schoolsRoutes)
router.use('/paper-categories', paperCategoriesRoutes)
router.use('/paper-groups', paperGroupsRoutes)
router.use('/coins', revisionCoinsRoutes)
router.use('/revision-coin-transactions', revisionCoinTransactionsRoutes)
router.use('/purchase-history', purchaseHistoryRoutes)
router.use('/paper-access', paperAccessRoutes)
router.use('/academic-paper-access', academicPaperAccessRoutes)
router.use('/user-paper-attempts', userPaperAttemptsRoutes)
router.use('/user-question-answers', userQuestionAnswersRoutes)
router.use('/contacts', contactsRoutes)
router.use('/shares', shareLinksRoutes)

export default router;