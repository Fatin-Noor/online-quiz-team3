import React, { useEffect, useState } from 'react';

const API = 'http://localhost:3002/api';
const blank = { text: '', options: ['', '', '', ''], correctOption: 0 };

export default function App() {
  const [role, setRole] = useState('teacher');
  const [items, setItems] = useState([]);
  const [quizForm, setQuizForm] = useState({ id: null, title: '', timeLimit: 10 });
  const [question, setQuestion] = useState(null); // { quizId, id, text, options, correctOption }
  const [msg, setMsg] = useState('');

  async function call(path, method = 'GET', body) {
    const res = await fetch(API + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-user-role': role },
      body: body && JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || 'Request failed');
    return data;
  }

  const load = async () => setItems(await call(role === 'teacher' ? '/quizzes' : '/quizzes/published'));

  async function run(task) {
    setMsg('');
    try { await task(); await load(); } catch (e) { setMsg(e.message); }
  }

  useEffect(() => { setItems([]); setQuestion(null); run(async () => {}); }, [role]);

  const saveQuiz = (e) => {
    e.preventDefault();
    const { id, title, timeLimit } = quizForm;
    run(async () => {
      await call(id ? `/quizzes/${id}` : '/quizzes', id ? 'PUT' : 'POST', { title, timeLimit });
      setQuizForm({ id: null, title: '', timeLimit: 10 });
    });
  };

  const saveQuestion = (e) => {
    e.preventDefault();
    const { quizId, id, ...data } = question;
    run(async () => {
      await call(`/quizzes/${quizId}/questions` + (id ? `/${id}` : ''), id ? 'PUT' : 'POST', data);
      setQuestion(null);
    });
  };

  return (
    <main>
      <h1>Member 2 — Quiz Manager</h1>
      <label>Demo user</label>
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="teacher">Teacher</option>
        <option value="student">Student</option>
      </select>
      <p className="bad">{msg}</p>

      {role === 'teacher' && (
        <form onSubmit={saveQuiz}>
          <h3>{quizForm.id ? 'Edit quiz' : 'Create quiz'}</h3>
          <label>Quiz title</label>
          <input value={quizForm.title} required onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })} />
          <label>Time limit (10–20 minutes)</label>
          <input type="number" min="10" max="20" value={quizForm.timeLimit} required
            onChange={(e) => setQuizForm({ ...quizForm, timeLimit: Number(e.target.value) })} />
          <button>{quizForm.id ? 'Save quiz' : 'Create quiz'}</button>
        </form>
      )}

      {items.map((x) => (
        <section className="card" key={x.id}>
          <b>{x.title}</b> — {x.timeLimit} min
          {role === 'teacher' && (
            <>
              {' '}— {x.published ? 'Published' : 'Draft'}
              {x.questions.map((q, i) => (
                <p key={q.id}>
                  {i + 1}. {q.text}
                  <button onClick={() => setQuestion({ quizId: x.id, ...q })}>Edit</button>
                  <button className="secondary"
                    onClick={() => run(() => call(`/quizzes/${x.id}/questions/${q.id}`, 'DELETE'))}>Remove</button>
                </p>
              ))}
              <div>
                <button onClick={() => setQuestion({ quizId: x.id, ...blank })}>Add question</button>
                <button onClick={() => setQuizForm({ id: x.id, title: x.title, timeLimit: x.timeLimit })}>Edit quiz</button>
                <button onClick={() => run(() => call(`/quizzes/${x.id}/${x.published ? 'unpublish' : 'publish'}`, 'POST'))}>
                  {x.published ? 'Unpublish' : 'Publish'}
                </button>
                <button className="secondary"
                  onClick={() => window.confirm('Delete this quiz?') && run(() => call(`/quizzes/${x.id}`, 'DELETE'))}>
                  Delete
                </button>
              </div>
            </>
          )}
        </section>
      ))}

      {question && (
        <form onSubmit={saveQuestion} className="card">
          <h3>{question.id ? 'Edit question' : 'Add question'}</h3>
          <label>Question</label>
          <input value={question.text} required onChange={(e) => setQuestion({ ...question, text: e.target.value })} />
          {question.options.map((value, i) => (
            <React.Fragment key={i}>
              <label>Option {i + 1}</label>
              <input value={value} required onChange={(e) => setQuestion({
                ...question, options: question.options.map((o, j) => (j === i ? e.target.value : o)),
              })} />
            </React.Fragment>
          ))}
          <label>Correct option</label>
          <select value={question.correctOption}
            onChange={(e) => setQuestion({ ...question, correctOption: Number(e.target.value) })}>
            {question.options.map((_, i) => <option key={i} value={i}>Option {i + 1}</option>)}
          </select>
          <button>Save question</button>
          <button type="button" className="secondary" onClick={() => setQuestion(null)}>Cancel</button>
        </form>
      )}
    </main>
  );
}