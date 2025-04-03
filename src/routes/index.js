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

export default router;