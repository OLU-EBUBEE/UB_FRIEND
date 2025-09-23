import React, { useEffect, useState } from 'react';

function DailyDigest() {
  const [homework, setHomework] = useState([]);
  const [burnout, setBurnout] = useState({});
  const [quote, setQuote] = useState('');
  const [food, setFood] = useState([]);
  const [summaries, setSummaries] = useState([]);

  useEffect(() => {
    // 📘 Homework Due Today
    fetch('http://localhost:5000/api/homework')
      .then(res => res.json())
      .then(data => {
        const today = new Date().toISOString().split('T')[0];
        const todayTasks = data.filter(item => item.due === today && !item.completed);
        setHomework(todayTasks);
      });

    // 🔥 Burnout Status
    fetch('http://localhost:5000/api/burnout')
      .then(res => res.json())
      .then(data => {
        const today = new Date().toISOString().split('T')[0];
        setBurnout(data[today] || {});
      });

    // 🧠 Professor Summary
    fetch('http://localhost:5000/api/professorsummary')
      .then(res => res.json())
      .then(data => setSummaries(data.slice(-2))); // recent 2

    // 🍽️ Food Ratings
    fetch('http://localhost:5000/api/food')
      .then(res => res.json())
      .then(data => setFood(data.slice(0, 2))); // top 2

    // 💬 Quote
    const quotes = [
      "You’re doing better than you think.",
      "Progress, not perfection.",
      "One task at a time.",
      "Rest is productive too.",
      "Consistency wins."
    ];
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">📰 Daily Digest</h2>

      {/* Motivational Quote */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 italic bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
        💬 {quote}
      </div>

      {/* Tasks Due */}
      <div>
        <h3 className="font-semibold">📝 Tasks Due Today</h3>
        {homework.length === 0 ? <p className="text-sm text-gray-600">No tasks due today!</p> :
          <ul className="list-disc list-inside text-sm">
            {homework.map((item, i) => <li key={i}>{item.title} ({item.course})</li>)}
          </ul>}
      </div>

      {/* Burnout Check-in */}
      <div>
        <h3 className="font-semibold">🔥 Burnout Status</h3>
        {burnout.level ? (
          <p>{burnout.level} — {burnout.comment}</p>
        ) : (
          <p className="text-sm text-gray-600">No entry for today</p>
        )}
      </div>

      {/* Food Recap */}
      <div>
        <h3 className="font-semibold">🍽️ Top Food Ratings</h3>
        {food.map((f, i) => (
          <p key={i}><strong>{f.name}</strong> — {f.avg_rating}★ ({f.total_reviews} reviews)</p>
        ))}
      </div>

      {/* Professor Summary */}
      <div>
        <h3 className="font-semibold">🧑‍🏫 Recent Professor Recaps</h3>
        {summaries.map((s, i) => (
          <div key={i} className="border p-3 rounded bg-gray-50 mt-2">
            <strong>{s.course}</strong>
            <p className="text-sm">{s.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DailyDigest;
