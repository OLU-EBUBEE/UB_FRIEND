import React, { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import HostLive from './HostLive';
import io from 'socket.io-client';
const socket = io('http://localhost:5000/live'); // Adjust URL as needed
import JoinLive from './JoinLive';

/* helper component to render a single MCQ item while editing */
function QuestionEditor({ q, onChange }) {
  return (

<div className="mb-4 border p-3 rounded">
     {/* Type selector */}
     <div className="mb-2 flex items-center gap-3 text-sm">
        <label className="font-medium">Type:</label>
        <select
          value={q.type}
          onChange={e => onChange({ ...q, type: e.target.value })}
          className="border rounded p-1"
        >
          <option value="mcq">Multiple-choice</option>
          <option value="text">Short answer</option>
        </select>
      </div>   
      
       <input
        className="w-full mb-2 p-2 border rounded"
        placeholder="Question text"
        value={q.prompt}
        onChange={e => onChange({ ...q, prompt: e.target.value })}
      />
     {q.type === 'mcq' && q.options.map((opt, k) => (

        <div key={k} className="flex items-center gap-2 mb-1">
          <input
            type="radio"
            checked={q.answer === k}
            onChange={() => onChange({ ...q, answer: k })}
          />
          <input
            className="flex-1 p-1 border rounded"
            value={opt}
            onChange={e => {
              const opts = [...q.options];
              opts[k] = e.target.value;
              onChange({ ...q, options: opts });
            }}
          />
        </div>
      ))}


      <button
        onClick={() => onChange({ ...q, options: [...q.options, ''] })}
        className="text-xs text-blue-600"
      >
        
      </button>

      {q.type === 'mcq' && (
        <button
          onClick={() => onChange({ ...q, options: [...q.options, ''] })}
          className="text-xs text-blue-600"
        >
          + option
        </button>
      )}

      {q.type === 'text' && (
        <input
          className="w-full p-2 border rounded"
          placeholder="Correct answer"
          value={q.answer}
          onChange={e => onChange({ ...q, answer: e.target.value })}
        />
      )}

    </div>
  );
}

/* FLASH-CARD player (local only) */
function FlashCard({ quiz }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const q = quiz.questions[idx];
  const answerText = q.type === 'mcq' ? q.options[q.answer] : q.answer;

   const go = next => {
    setIdx(idx + next);
    setFlipped(false);
  };

     return (
    <div className="flex flex-col items-center">
      {/* card container */}
      <div
        className="w-96 h-64 relative cursor-pointer"
        style={{ perspective: '1000px' }}
        onClick={() => setFlipped(!flipped)}
      >
        {/* inner wrapper that rotates */}
        <div
          style={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            transition: 'transform 0.6s',
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* front face */}
          <div
            className="flex items-center justify-center p-4 text-center
                       bg-white dark:bg-gray-800 rounded-lg shadow-xl"
            style={{
              backfaceVisibility: 'hidden',
              position: 'absolute',
              width: '100%',
              height: '100%',
            }}
          >
            {q.prompt}
          </div>

          {/* back face */}
          <div
            className="flex items-center justify-center p-4 text-center
                       bg-green-600 text-white rounded-lg shadow-xl"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              position: 'absolute',
              width: '100%',
              height: '100%',
            }}
          >
            {answerText}
          </div>
        </div>
      </div>

      {/* navigation */}
      <div className="flex gap-4 mt-4">
        <button
          disabled={idx === 0}
          onClick={() => go(-1)}
          className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-30"
        >
          Prev
        </button>
        <button
          disabled={idx === quiz.questions.length - 1}
          onClick={() => go(1)}
          className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-30"
        >
          Next
        </button>
      </div>
    </div>
  );

}

function QuizMaker() {
  /* tab: 'create' | 'play' */
  const [tab, setTab] = useState('create');

  /* build-quiz state */
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([]);

  /* play-quiz state */
  const [quizIdInput, setQuizIdInput] = useState('');
  const [quizToPlay, setQuizToPlay] = useState(null);
  const [allQuizzes, setAllQuizzes] = useState([]);


  

  /* fetch quiz list on mount (for quick pick table) */
  useEffect(() => {
    fetch('/api/quiz/all')
      .then(r => (r.ok ? r.json() : []))
      .then(setAllQuizzes)
      .catch(() => {});
  }, []);

  /* helpers */
  const addQuestion = () =>
    setQuestions([
      ...questions,
      { id: uuid(), type: 'mcq', prompt: '', options: ['', ''], answer: 0 },
    ]);

  const updateQuestion = (id, newQ) =>
    setQuestions(questions.map(q => (q.id === id ? newQ : q)));

  const saveQuiz = async () => {
    const res = await fetch('/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        creator_id: 'demoUser',
        questions,
      }),
    });
    const { quiz_id } = await res.json();
    alert(`Saved! Quiz PIN: ${quiz_id.slice(0, 8)}`);
    /* refresh list so it appears in play tab */
    const newList = await (await fetch('/api/quiz/all')).json();
    setAllQuizzes(newList);
    setTitle('');
    setQuestions([]);
  };

  const loadQuiz = async id => {
    const res = await fetch(`/api/quiz/${id}`);
    if (res.ok) {
      const q = await res.json();
      setQuizToPlay(q);
    } else {
      alert('Quiz not found');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* tabs */}
      <div className="mb-6 flex gap-4 border-b dark:border-gray-600">
  {['create','play','host','join'].map(t => (
    <button
      key={t}
      onClick={()=>setTab(t)}
      className={`pb-2 ${tab===t
        ? 'border-b-2 border-blue-500 text-blue-600 dark:border-blue-400'
        : 'text-gray-500'}`}
    >
      {{
        create:'🛠 Make Quiz',
        play :'▶️ Flash-cards',
        host :'🎤 Host Live',
        join :'📱 Join Live'
      }[t]}
    </button>
  ))}
</div>

      {/* CREATE TAB ------------------------------------------------ */}
      {tab === 'create' && (
        <div className="border border-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 p-6 rounded shadow">
          <input
            className="w-full border-2 border-blue-500 dark:border-blue-400 bg-white dark:bg-gray-700 p-2 mb-4 rounded"
            placeholder="Quiz title"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          {questions.map(q => (
            
    <QuestionEditor key={q.id} q={q} onChange={nq => updateQuestion(q.id, nq)} />
  ))}

          <div className="flex flex-wrap gap-3 mt-4">

          <button onClick={addQuestion} className="bg-blue-600 text-white px-4 py-2 font semi-bold rounded">+ Multiple Choice</button>
<button onClick={() =>
      setQuestions([...questions,
        { id: uuid(), type:'text', prompt:'', answer:'' }])}
   className="bg-purple-600 text-white px-4 py-2 rounded">
  + Short Answer 
</button>
          <button
            onClick={saveQuiz}
            disabled={!title || questions.length === 0}
            className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-40"
          >
            Save Quiz
          </button>
        </div>
        </div>
      )}

{/* HOST TAB ------------------------------------------------ */}

      {tab==='host' && (
  <HostLive allQuizzes={allQuizzes}/>
)}

{/* JOIN TAB ---------------------------------------------- */}
{tab==='join' && <JoinLive/>}

      {/* PLAY TAB ------------------------------------------------- */}
      {tab === 'play' && (
        <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 p-6 rounded shadow">
          {/* quick pick list */}
          {allQuizzes.length > 0 && (
            <table className="w-full text-sm mb-6">
              <thead>
                <tr className="text-left border-b dark:border-gray-600">
                  <th className="p-2">Quiz</th>
                  <th className="p-2">ID</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {allQuizzes.map(q => (
                  <tr key={q.quiz_id} className="border-b dark:border-gray-700">
                    <td className="p-2">{q.title}</td>
                    <td className="p-2">
                      <button
                        onClick={() => loadQuiz(q.quiz_id)}
                        className="text-blue-600 underline"
                      >
                        Play
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* manual ID entry */}
          <div className="flex gap-3 mb-4">
            <input
              className="flex-1 border-2 border-blue-500 dark:border-blue-400 bg-white dark:bg-gray-700 p-2 rounded"
              placeholder="Paste Quiz ID"
              value={quizIdInput}
              onChange={e => setQuizIdInput(e.target.value)}
            />
            <button
              onClick={() => loadQuiz(quizIdInput)}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Load
            </button>
          </div>

          {/* flash-card view */}
          {quizToPlay && <FlashCard quiz={quizToPlay} />}
        </div>
      )}
    </div>

  );
}

export default QuizMaker;