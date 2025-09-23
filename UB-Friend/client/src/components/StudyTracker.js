import React, { useState, useEffect } from 'react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { Line } from 'react-chartjs-2';
import { Chart, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);


function StudyTimer() {
  const [subject, setSubject] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [sessions, setSessions] = useState([]);
  const [dailyGoal, setDailyGoal] = useState(120); // Daily goal in minutes
  const [totalToday, setTotalToday] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [sessionGoal, setSessionGoal] = useState(30); // Each timer goal
  const [sessionProgress, setSessionProgress] = useState(0);
  const [streaks, setStreaks] = useState({ currentStreak: 0, longestStreak: 0 });
  const [ringtone, setRingtone] = useState('magic-marimba'); // default
  const [subjectStats, setSubjectStats] = useState({});
  const [activeTab, setActiveTab] = useState('timer');
  const [noteText, setNoteText] = useState('');
  const [notes,    setNotes]    = useState([]);



  


  const { width, height } = useWindowSize();

  useEffect(() => {
    const stored = localStorage.getItem('timedStudySessions');
    if (stored) setSessions(JSON.parse(stored));
  }, []);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        const seconds = Math.floor((Date.now() - startTime) / 1000);
        setElapsed(seconds);
        setSessionProgress(Math.min((seconds / (sessionGoal * 60)) * 100, 100));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, startTime, sessionGoal]);

  useEffect(() => {
    const todayStr = new Date().toLocaleDateString();
    const todaySessions = sessions.filter(s => s.date === todayStr);
    const total = todaySessions.reduce((sum, s) => sum + s.duration, 0);
    setTotalToday(total);
    setShowConfetti(total >= dailyGoal);
    calculateStreaks(sessions);
  }, [sessions, dailyGoal]);

  useEffect(() => {
  const stored = localStorage.getItem('studyNotes');
  if (stored) setNotes(JSON.parse(stored));
}, []);
    

useEffect(() => {
  if (sessionProgress >= 100) {
    const audio = new Audio(`/sounds/${ringtone}.mp3`);
    audio.play();
  }

    }, [sessionProgress, ringtone]);

    useEffect(() => {
  const stats = {};
  const today = new Date();
  sessions.forEach(s => {
    const sessionDate = new Date(s.date);
    const diff = Math.floor((today - sessionDate) / (1000 * 60 * 60 * 24));
    if (diff >= 0 && diff < 7) {  // Only include sessions from this week
      if (!stats[s.subject]) stats[s.subject] = 0;
      stats[s.subject] += s.duration;
    }
  });
  setSubjectStats(stats);
}, [sessions]);


  const calculateStreaks = (sessionList) => {
    const dates = sessionList.map(s => s.date);
    const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(a) - new Date(b));

    let current = 0;
    let longest = 0;
    let previous = null;

    uniqueDates.forEach(dateStr => {
      const date = new Date(dateStr);
      if (previous) {
        const diff = (date - previous) / (1000 * 60 * 60 * 24);
        if (diff === 1) {
          current++;
        } else if (diff > 1) {
          current = 1;
        }
      } else {
        current = 1;
      }
      if (current > longest) longest = current;
      previous = date;
    });

    const todayStr = new Date().toLocaleDateString();
    const studiedToday = sessionList.some(s => s.date === todayStr);
    setStreaks({
      currentStreak: studiedToday ? current : 0,
      longestStreak: longest
    });
  };

  const startTimer = () => {
    if (!subject.trim()) return alert('Enter a subject');
    setStartTime(Date.now());
    setIsRunning(true);
    setSessionProgress(0);
  };

  const stopTimer = () => {
    setIsRunning(false);
    const duration = elapsed;
    const newSession = {
      subject,
      duration: Math.floor(duration / 60),
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString()
    };

    const updated = [...sessions, newSession];
    setSessions(updated);
    localStorage.setItem('timedStudySessions', JSON.stringify(updated));
    setElapsed(0);
    setStartTime(null);
    setSubject('');
    setSessionProgress(0);
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  const getWeeklyData = () => {
  const data = Array(7).fill(0);
  const today = new Date();
  sessions.forEach(session => {
    const sessionDate = new Date(session.date);
    const diff = Math.floor((today - sessionDate) / (1000 * 60 * 60 * 24));
    if (diff >= 0 && diff < 7) {
      data[6 - diff] += session.duration; // align from oldest to newest
    }
  });
  return data;
};

const TimerCircle = () => (
  <div className="fixed top-14 right-4">
    <div className="w-24 h-24 rounded-full border-4 border-green-400 flex items-center justify-center bg-white shadow-lg dark:bg-gray-700">
      <span className="text-lg font-bold text-gray-900 dark:text-white">{formatTime(elapsed)}</span>
    </div>
  </div>
);

const weeklyLabels = [...Array(7)].map((_, i) =>
  new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString(undefined, { weekday: 'short' })
);

const weeklyData = {
  labels: weeklyLabels,
  datasets: [
    {
      label: 'Minutes Studied',
      data: getWeeklyData(),
      fill: false,
      borderColor: 'rgb(75, 192, 192)',
      tension: 0.3,
    },
  ],
};

const studiedToday = sessions.some(s => s.date === new Date().toLocaleDateString());

const pieData = {
  labels: Object.keys(subjectStats),
  datasets: [{
    label: 'Study Time (mins)',
    data: Object.values(subjectStats),
    backgroundColor: [
      '#4ade80', '#60a5fa', '#facc15', '#f87171', '#a78bfa'
    ]
  }]
};

<Pie data={pieData} />

const saveNote = () => {
  if (!noteText.trim()) return;                      // ignore empty
  const newNote = {
    text : noteText.trim(),
    date : new Date().toISOString()
  };
  const updated = [newNote, ...notes];               // newest first
  setNotes(updated);
  localStorage.setItem('studyNotes', JSON.stringify(updated));
  setNoteText('');
};


  return (
    <div className="p-6">
      {showConfetti && <Confetti width={width} height={height} />}
      <h2 className="text-2xl font-bold mb-4">🕒 Study Timer</h2>

      <div className="flex space-x-4 mb-6">
  <button onClick={() => setActiveTab('timer')} className={activeTab === 'timer' ? 'font-bold text-blue-600' : ''}>⏱ Timer</button>
  <button onClick={() => setActiveTab('stats')} className={activeTab === 'stats' ? 'font-bold text-blue-600' : ''}>📊 Stats</button>
  <button onClick={() => setActiveTab('notes')} className={activeTab === 'notes' ? 'font-bold text-blue-600' : ''}>📝 Notes</button>
</div>

{activeTab === 'timer' && (
  <>
    {/* ⏱ Timer Panel */}
    <div className="bg-white rounded shadow p-4 space-y-4 mb-6 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
      <input
        type="text"
        placeholder="Subject (e.g. Chemistry)"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        disabled={isRunning}
        className="w-full border p-2 rounded bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
      />
      <TimerCircle />

      {/* 🎯 Session Goal */}
      <div className="mb-2">
        <label className="text-sm font-medium">🎯 Session Goal (mins)</label>
        <input
          type="number"
          min="1"
          value={sessionGoal}
          onChange={(e) => setSessionGoal(parseInt(e.target.value))}
          className="border p-2 rounded w-full bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
          disabled={isRunning}
        />
      </div>
      <div className="w-full bg-gray-200 h-4 rounded overflow-hidden">
        <div
          className="bg-blue-500 h-full text-xs text-white flex items-center justify-center"
          style={{ width: `${sessionProgress}%` }}
        >
          {Math.round(sessionProgress)}%
        </div>
      </div>

      {isRunning ? (
        <button onClick={stopTimer} className="w-full bg-red-600 text-white py-2 rounded">⏹ Stop</button>
      ) : (
        <button onClick={startTimer} className="w-full bg-green-600 text-white py-2 rounded">▶️ Start</button>
      )}
    </div>

    {/* 📅 Daily Study Goal */}
    <div className="mb-6">
      <label className="block font-medium mb-1">📅 Daily Study Goal (minutes)</label>
      <input
        type="number"
        value={dailyGoal}
        onChange={(e) => setDailyGoal(parseInt(e.target.value))}
        className="border p-2 rounded w-full mb-2 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
      />
      <div className="w-full bg-gray-200 h-5 rounded overflow-hidden">
        <div
          className="bg-green-500 h-full text-xs text-white flex items-center justify-center"
          style={{ width: `${Math.min((totalToday / dailyGoal) * 100, 100)}%` }}
        >
          {Math.round((totalToday / dailyGoal) * 100)}%
        </div>
      </div>
      <p className="text-sm mt-1 text-gray-600">
        {totalToday} min studied / {dailyGoal} min goal
      </p>
    </div>

    

    {/* 📚 Today’s Sessions */}
    <div className="bg-white rounded shadow p-4 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
      <h3 className="text-lg font-semibold mb-2">📚 Today's Sessions</h3>
      {sessions.filter(s => s.date === new Date().toLocaleDateString()).length === 0 ? (
        <p className="text-gray-500 italic">No sessions yet.</p>
      ) : (
        <ul className="list-disc list-inside text-sm">
          {sessions
            .filter(s => s.date === new Date().toLocaleDateString())
            .map((s, i) => (
              <li key={i}>
                <strong>{s.subject}</strong> – {s.duration} min at {s.time}
              </li>
            ))}
        </ul>
      )}
    </div>

    {/* 🔥 Streaks */}
    <div className="bg-white p-4 rounded shadow text-center mt-6 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
      <h3 className="text-lg font-bold">🔥 Study Streaks</h3>
      <p className="text-blue-600 mt-2 dark:text-red-600">Current Streak: {streaks.currentStreak} day(s)</p>
      <p className="text-green-600">Longest Streak: {streaks.longestStreak} day(s)</p>
    </div>

    {/* ⚠️ Reminder if no study today */}
    {!studiedToday && (
      <div className="bg-white-100 border border-blue-300 text-yellow-800 px-4 py-2 rounded mb-6">
        ⚠️ You haven’t studied yet today. You might lose your streak!
      </div>
    )}

    {/* 📈 Weekly Study Line Chart 
<div className="bg-white rounded shadow p-4 mt-6">
  <h3 className="text-lg font-bold mb-2">📊 Weekly Progress</h3> 
  <Line data={weeklyData} /> 
</div> */}

{/* 🔔 Ringtone Selector */}
    <div className="mb-4">
      <label className="block mb-1 font-medium">🔔 Session Completion Sound</label>
      <select
        value={ringtone}
        onChange={(e) => setRingtone(e.target.value)}
        className="border p-2 rounded w-full bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
      >
        <option value="game-success">🔔 game-success</option>
        <option value="doorbell-single-press">🎵 doorbell-single-press</option>
        <option value="magic-marimba">🚨 magic-marimba</option>
      </select>
    </div>

  </>
)}

{activeTab === 'stats' && (
  <div className="bg-white rounded shadow p-4 space-y-6">
    <h3 className="text-lg font-bold mb-4">📊 Study Stats</h3>
    <div className="w-[300px] mx-auto">
      <Pie
        data={pieData}
        options={{
          plugins: {
            tooltip: {
              callbacks: {
                label: function (context) {
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const value = context.parsed;
                  const percentage = ((value / total) * 100).toFixed(1);
                  return `${context.label}: ${value} mins (${percentage}%)`;
                },
              },
            },
          },
        }}
      />
    </div>
    
    <Line data={weeklyData} />
  </div>
  
)}

{activeTab === 'notes' && (
  <div className="space-y-4">
    <textarea
      rows={3}
      className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"
      placeholder="How did the study session go?"
      value={noteText}
      onChange={e => setNoteText(e.target.value)}
    />

    <button
      onClick={saveNote}
      disabled={!noteText.trim()}
      className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-40"
    >
      💾 Save note
    </button>

    {/* list of past notes */}
    {notes.length === 0 ? (
      <p className="text-sm text-gray-500 italic">No notes yet.</p>
    ) : (
      <ul className="space-y-2">
        {notes.map((n, i) => (
          <li key={i} className="bg-white dark:bg-gray-800 p-3 rounded shadow">
            <p className="text-gray-800 dark:text-gray-100">{n.text}</p>
            <span className="text-xs text-gray-500">
              {new Date(n.date).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
)}


      {/* 🔔 Reminder if no session today */}
{!studiedToday && (
  <div className="bg-white-100 border border-blue-300 text-yellow-800 px-4 py-2 rounded mb-6">
    ⚠️ You haven’t studied yet today. You might lose your streak!
  </div>
)}


      


    </div>
  );
}

export default StudyTimer;
