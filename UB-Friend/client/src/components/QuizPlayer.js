import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function QuizPlayer({ mode='flashcard' }) {
  const { id } = useParams();                 // URL /play/:id
  const [quiz, setQuiz] = useState(null);
  const [idx, setIdx] = useState(0);
  const [showAns, setShowAns] = useState(false);

  useEffect(()=>{
    fetch(`/api/quiz/${id}`).then(r=>r.json()).then(setQuiz);
  },[id]);

  if(!quiz) return <p>Loading…</p>;
  const q = quiz.questions[idx];

  return (
    <div className="max-w-xl mx-auto p-6 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded shadow">
      <h2 className="text-xl font-bold mb-4">{quiz.title}</h2>

      {mode==='flashcard' && (
        <>
          <p className="text-lg mb-4">{q.prompt}</p>
          {showAns
            ? <p className="italic mb-4">Answer: {q.type==='mcq' ? q.options[q.answer] : q.answer}</p>
            : <button onClick={()=>setShowAns(true)} className="bg-blue-500 text-white px-4 py-2 rounded mb-4">Show Answer</button>}
          <div className="flex gap-4">
            <button disabled={idx===0} onClick={()=>{setIdx(idx-1);setShowAns(false);}}
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded">Prev</button>
            <button disabled={idx===quiz.questions.length-1} onClick={()=>{setIdx(idx+1);setShowAns(false);}}
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded">Next</button>
          </div>
        </>
      )}

      {mode==='live-host' && <p>🚧 live host mode coming next</p>}
    </div>
  );
}
