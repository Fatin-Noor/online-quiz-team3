// Member 2: F3 (quiz and question management) + F4 (publish and unpublish)
import { Router } from 'express';
import fs from 'node:fs';
import { loggedIn, teacherOnly } from './authStub.js';

const r = Router();
const read = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);
const all = () => read('data/quizzes.json');
const save = (quizzes) => fs.writeFileSync('data/quizzes.json', JSON.stringify(quizzes, null, 2));
const hasAttempts = (quizId) => read('data/attempts.json').some((a) => a.quizId === quizId);

const fail = (res, code, error) => res.status(code).json({ error });
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isTimeLimit = (v) => Number.isInteger(v) && v >= 10 && v <= 20;

// Loads the quiz only if it belongs to the logged-in teacher
function ownQuiz(req, res, next) {
  req.quizzes = all();
  req.quiz = req.quizzes.find((q) => q.id === req.params.id && q.ownerId === req.user.id);
  return req.quiz ? next() : fail(res, 404, 'Quiz not found');
}

function questionsEditable(req, res, next) {
  return hasAttempts(req.quiz.id)
    ? fail(res, 409, 'Cannot change questions of a quiz that already has attempts')
    : next();
}

function questionData({ text, options, correctOption } = {}) {
  if (!isText(text)) return null;
  if (!Array.isArray(options) || options.length !== 4 || !options.every(isText)) return null;
  if (![0, 1, 2, 3].includes(correctOption)) return null;
  return { text: text.trim(), options: options.map((o) => o.trim()), correctOption };
}
const questionError = 'Question needs text, exactly 4 options and one correct option';

// Students see published quizzes only, never the questions or correct answers
r.get('/quizzes/published', loggedIn, (req, res) =>
  res.json(all().filter((q) => q.published).map(({ id, title, timeLimit }) => ({ id, title, timeLimit }))));

r.get('/quizzes', teacherOnly, (req, res) => res.json(all().filter((q) => q.ownerId === req.user.id)));

r.post('/quizzes', teacherOnly, (req, res) => {
  const { title, timeLimit } = req.body;
  if (!isText(title) || !isTimeLimit(timeLimit)) return fail(res, 400, 'Title and time limit (10-20 minutes) required');
  const quizzes = all();
  const quiz = { id: Date.now().toString(), ownerId: req.user.id, title: title.trim(), timeLimit, published: false, questions: [] };
  quizzes.push(quiz);
  save(quizzes);
  res.status(201).json(quiz);
});

r.put('/quizzes/:id', teacherOnly, ownQuiz, (req, res) => {
  const { title = req.quiz.title, timeLimit = req.quiz.timeLimit } = req.body;
  if (!isText(title) || !isTimeLimit(timeLimit)) return fail(res, 400, 'Title and time limit (10-20 minutes) required');
  if (timeLimit !== req.quiz.timeLimit && hasAttempts(req.quiz.id))
    return fail(res, 409, 'Cannot change the time limit after attempts');
  Object.assign(req.quiz, { title: title.trim(), timeLimit });
  save(req.quizzes);
  res.json(req.quiz);
});

r.delete('/quizzes/:id', teacherOnly, ownQuiz, (req, res) => {
  if (hasAttempts(req.quiz.id)) return fail(res, 409, 'Cannot delete a quiz with attempts');
  save(req.quizzes.filter((q) => q !== req.quiz));
  res.json({ ok: true });
});

r.post('/quizzes/:id/questions', teacherOnly, ownQuiz, questionsEditable, (req, res) => {
  const data = questionData(req.body);
  if (!data) return fail(res, 400, questionError);
  req.quiz.questions.push({ id: Date.now().toString(), ...data });
  save(req.quizzes);
  res.status(201).json(req.quiz);
});

r.put('/quizzes/:id/questions/:qid', teacherOnly, ownQuiz, questionsEditable, (req, res) => {
  const question = req.quiz.questions.find((q) => q.id === req.params.qid);
  if (!question) return fail(res, 404, 'Question not found');
  const data = questionData(req.body);
  if (!data) return fail(res, 400, questionError);
  Object.assign(question, data);
  save(req.quizzes);
  res.json(req.quiz);
});

r.delete('/quizzes/:id/questions/:qid', teacherOnly, ownQuiz, questionsEditable, (req, res) => {
  if (!req.quiz.questions.some((q) => q.id === req.params.qid)) return fail(res, 404, 'Question not found');
  if (req.quiz.published && req.quiz.questions.length <= 3)
    return fail(res, 409, 'A published quiz needs at least 3 questions');
  req.quiz.questions = req.quiz.questions.filter((q) => q.id !== req.params.qid);
  save(req.quizzes);
  res.json(req.quiz);
});

r.post('/quizzes/:id/publish', teacherOnly, ownQuiz, (req, res) => {
  if (req.quiz.questions.length < 3) return fail(res, 400, 'At least 3 questions are required to publish');
  req.quiz.published = true;
  save(req.quizzes);
  res.json(req.quiz);
});

r.post('/quizzes/:id/unpublish', teacherOnly, ownQuiz, (req, res) => {
  req.quiz.published = false;
  save(req.quizzes);
  res.json(req.quiz);
});

export default r;