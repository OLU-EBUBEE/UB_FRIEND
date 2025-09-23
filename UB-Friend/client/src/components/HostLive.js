import { useState, useEffect } from 'react';
import socket from '../socket';

function HostLive({ allQuizzes }) {
  const [quiz,     setQuiz]   = useState(null);
  const [pin,      setPin]    = useState('');
  const [players,  setPlayers]= useState(0);
  const [duration, setDuration] = useState(20);
  const [curIndex, setCurIndex] = useState(-1);   // -1 = lobby
  const [board,    setBoard]   = useState([]);

  /* one-time socket listeners */
  useEffect(() => {
    const onReady   = d  => { setPin(d.pin);  setPlayers(0); };
    const onJoined  = () => setPlayers(p => p + 1);
    const onQ       = q  => setCurIndex(q.index);
    const onBoard   = d  => setBoard(d.top);
    const onEnd     = d  => setBoard(d.leaderboard);

    socket.on('host_ready',    onReady);
    socket.on('player_joined', onJoined);
    socket.on('question',      onQ);
    socket.on('leaderboard',   onBoard);
    socket.on('game_over',     onEnd);

    return () => {
      socket.off('host_ready',    onReady);
      socket.off('player_joined', onJoined);
      socket.off('question',      onQ);
      socket.off('leaderboard',   onBoard);
      socket.off('game_over',     onEnd);
    };
  }, []);

  /* host clicks a quiz to open a room */
  const startGame = q => {
    setQuiz(q);
    setCurIndex(-1);
    setBoard([]);
    setPin('');                  // clear old pin

    socket.emit('host_start', { quiz_id: q.quiz_id });   // ✅ CORRECT FIELD
  };

  /* next question */
  const nextQuestion = () =>
    socket.emit('next_question', { pin, duration });

  /* ─────────────────────────── UI ─────────────────────────── */

  if (!quiz) {
    return (
      <table className="w-full text-sm">
        <tbody>
          {allQuizzes.map(q => (
            <tr key={q.quiz_id} className="border-b">
              <td className="p-2">
                <button
                  onClick={() => startGame(q)}
                  className="underline text-blue-600"
                >
                  {q.title}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold">{quiz.title}</h3>

      {pin && (
        <p className="text-lg">
          PIN: <span className="font-mono">{pin}</span>
        </p>
      )}

      <div className="
        p-3 rounded
        bg-yellow-100 text-yellow-800
        dark:bg-yellow-900 dark:text-yellow-200
      ">
        {curIndex === -1
          ? `Room open – waiting for players (${players} joined)`
          : `Question ${curIndex + 1} sent`}
      </div>

      <label className="block text-sm">
        Seconds per question:
        <input
          type="number"
          min="5" max="60"
          value={duration}
          onChange={e => setDuration(+e.target.value)}
          className="ml-2 w-20 border p-1 rounded"
        />
      </label>

      <button
        onClick={nextQuestion}
        disabled={!pin || players === 0}
        className="bg-blue-600 text-white px-6 py-3 rounded
                   disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Next question
      </button>

      {board.length > 0 && (
        <div>
          <h4 className="font-semibold mt-6 mb-2">Top 5</h4>
          <ol className="list-decimal ml-6 space-y-1">
            {board.map(([nick, score]) => (
              <li key={nick}>{nick} – {score}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export default HostLive;
