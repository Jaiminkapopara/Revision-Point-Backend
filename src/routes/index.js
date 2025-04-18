import express from 'express';

const router = express.Router();

try {
  const { default: authRoutes } = await import('./auth.routes.js');
  router.use('/auth', authRoutes);
} catch (err) {
  console.error('❌ Failed to load auth.routes.js:', err);
}

try {
  const { default: userRoutes } = await import('./user.routes.js');
  router.use('/users', userRoutes);
} catch (err) {
  console.error('❌ Failed to load user.routes.js:', err);
}

try {
  const { default: educationBoardsRoutes } = await import('./education-boards.routes.js');
  router.use('/education-boards', educationBoardsRoutes);
} catch (err) {
  console.error('❌ Failed to load education-boards.routes.js:', err);
}

try {
  const { default: subjectsRoutes } = await import('./subjects.routes.js');
  router.use('/subjects', subjectsRoutes);
} catch (err) {
  console.error('❌ Failed to load subjects.routes.js:', err);
}

try {
  const { default: academicPaperRoutes } = await import('./academic-papers.routes.js');
  router.use('/academic-papers', academicPaperRoutes);
} catch (err) {
  console.error('❌ Failed to load academic-papers.routes.js:', err);
}

try {
  const { default: questionsRoutes } = await import('./questions.routes.js');
  router.use('/questions', questionsRoutes);
} catch (err) {
  console.error('❌ Failed to load questions.routes.js:', err);
}

try {
  const { default: questionSolutionsRoutes } = await import('./question-solutions.routes.js');
  router.use('/question-solutions', questionSolutionsRoutes);
} catch (err) {
  console.error('❌ Failed to load question-solutions.routes.js:', err);
}

try {
  const { default: questionHintsRoutes } = await import('./question-hints.routes.js');
  router.use('/question-hints', questionHintsRoutes);
} catch (err) {
  console.error('❌ Failed to load question-hints.routes.js:', err);
}

try {
  const { default: questionEquationsRoutes } = await import('./question-equations.routes.js');
  router.use('/question-equations', questionEquationsRoutes);
} catch (err) {
  console.error('❌ Failed to load question-equations.routes.js:', err);
}

try {
  const { default: questionTopicsRoutes } = await import('./question-topics.routes.js');
  router.use('/question-topics', questionTopicsRoutes);
} catch (err) {
  console.error('❌ Failed to load question-topics.routes.js:', err);
}

try {
  const { default: bookmarkPapersRoutes } = await import('./user-bookmark-papers.routes.js');
  router.use('/bookmark-papers', bookmarkPapersRoutes);
} catch (err) {
  console.error('❌ Failed to load user-bookmark-papers.routes.js:', err);
}

try {
  const { default: bookmarkQuestionsRoutes } = await import('./user-bookmark-questions.routes.js');
  router.use('/bookmark-questions', bookmarkQuestionsRoutes);
} catch (err) {
  console.error('❌ Failed to load user-bookmark-questions.routes.js:', err);
}

try {
  const { default: standardsRoutes } = await import('./standards.routes.js');
  router.use('/standards', standardsRoutes);
} catch (err) {
  console.error('❌ Failed to load standards.routes.js:', err);
}

try {
  const { default: schoolsRoutes } = await import('./schools.routes.js');
  router.use('/schools', schoolsRoutes);
} catch (err) {
  console.error('❌ Failed to load schools.routes.js:', err);
}

try {
  const { default: paperCategoriesRoutes } = await import('./paper-categories.routes.js');
  router.use('/paper-categories', paperCategoriesRoutes);
} catch (err) {
  console.error('❌ Failed to load paper-categories.routes.js:', err);
}

try {
  const { default: paperGroupsRoutes } = await import('./paper-groups.routes.js');
  router.use('/paper-groups', paperGroupsRoutes);
} catch (err) {
  console.error('❌ Failed to load paper-groups.routes.js:', err);
}

export default router;
