import { useState, useEffect } from 'react';
import socket from '../socket';

function JoinLive() {
  const [quizId, setQuizId] = useState('');
  const [nick, setNick]     = useState('');
  const [pin, setPin]       = useState('');
  const [joined, setJoined] = useState(false);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [correct,  setCorrect]  = useState(null);

  useEffect(()=>{
    socket.on('question', q=>{
      setQuestion(q); setSelected(null); setCorrect(null);
    });
    socket.on('answer_result', res=>{
      if (res.nickname===nick) { setCorrect(res.correct); }
    });
    return ()=> socket.off('question').off('answer_result');
  }, [nick]);

  const join = ()=>{
    socket.emit('join_room', { pin: pin, nickname: nick });
    setJoined(true);
  };

  const sendAns = i=>{
    setSelected(i);
    socket.emit('answer', { pin: pin, nickname: nick, choice: i });
  };

  if (!joined) {
    return (
      <div className="space-y-4">
        <input placeholder="GAME PIN" value={quizId}
          onChange={e=>setQuizId(e.target.value)}
          className="w-full border p-2 rounded dark:bg-gray-700" />
        <input placeholder="Nickname" value={nick}
          onChange={e=>setNick(e.target.value)}
          className="w-full border p-2 rounded dark:bg-gray-700"/>
        <button onClick={join}
          className="bg-blue-600 text-white px-4 py-2 rounded">Join</button>
      </div>
    );
  }

  if (!question) return <p>Waiting for host…</p>;

  return (
    <div>
      <h4 className="text-lg font-semibold mb-4">{question.prompt}</h4>
      {question.options.map((opt,i)=>(
        <button key={i}
          disabled={selected!==null}
          onClick={()=>sendAns(i)}
          className={`block w-full text-left p-2 mb-2 border rounded
            ${selected===i ? 'bg-blue-200' : ''}`}>
          {opt}
        </button>
      ))}
      {selected!==null && correct!==null && (
        <p className="mt-4 font-bold">
          {correct ? '✅ Correct!' : '❌ Wrong.'}
        </p>
      )}
    </div>
  );
}

export default JoinLive;
