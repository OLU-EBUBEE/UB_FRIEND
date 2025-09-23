import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';

Chart.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

const quotes = [
  "You’re doing better than you think.",
  "One step at a time is still progress.",
  "Your future self is already proud of you.",
  "Resting is productive too.",
  "Don’t stop now — you’ve got this.",
  "Success is built on small wins.",
  "You're allowed to feel tired — just don’t quit.",
  "Every day is a fresh start.",
  "Difficult roads lead to beautiful destinations.",
  "You’ve survived 100% of your worst days so far.",
  "Everything is possible to him that believes."+
  "                                 -- Mark 9:23",
  "For the Lord is good; his steadfast love endures forever, and his faithfulness to all generations."+
  "                                 -- Psalm 100:5"
  
];

function BurnoutTracker() {
  const today = new Date().toISOString().split('T')[0];
  const [energy, setEnergy] = useState(5);
  const [focus, setFocus] = useState(5);
  const [stress, setStress] = useState(5);
  const [log, setLog] = useState({});
  const [quote, setQuote] = useState('');
  const [assessment, setAssessment] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/burnout')
      .then(res => res.json())
      .then(data => setLog(data))
      .catch(err => console.error("Error fetching burnout log:", err));
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  useEffect(() => {
    const entries = Object.entries(log);
    if (entries.length % 5 === 0 && entries.length > 0) {
      const lastFive = entries.slice(-5).map(([_, val]) => val);
      const avgStress = lastFive.reduce((sum, x) => sum + x.stress, 0) / 5;
      if (avgStress >= 8) {
        setAssessment("⚠️ High stress detected. You should take a break or talk to someone.");
      } else if (avgStress >= 5) {
        setAssessment("😐 Moderate stress levels. Keep taking care of yourself.");
      } else {
        setAssessment("😊 You're doing great! Keep it up and maybe enjoy something fun.");
      }
    } else {
      setAssessment('');
    }
  }, [log]);

  const handleSubmit = () => {
    const entry = { energy, focus, stress };
    fetch('http://localhost:5000/api/burnout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, entry })
    })
      .then(() => {
        const updatedLog = { ...log, [today]: entry };
        setLog(updatedLog);
        alert('Check-in saved for today!');
      })
      .catch(err => {
        console.error("Error saving burnout entry:", err);
        alert('Failed to save entry');
      });
  };

  const pastDates = Object.keys(log).slice(-7);
  const dataPoints = pastDates.map(date => log[date]);

  const chartData = {
    labels: pastDates,
    datasets: [
      {
        label: 'Energy',
        data: dataPoints.map(d => d.energy),
        borderColor: '#3b82f6',
        backgroundColor: '#3b82f633',
        tension: 0.3,
      },
      {
        label: 'Focus',
        data: dataPoints.map(d => d.focus),
        borderColor: '#10b981',
        backgroundColor: '#10b98133',
        tension: 0.3,
      },
      {
        label: 'Stress',
        data: dataPoints.map(d => d.stress),
        borderColor: '#ef4444',
        backgroundColor: '#ef444433',
        tension: 0.3,
      },
    ]
  };

  const chartOptions = {
    responsive: true,
    scales: {
      y: { min: 0, max: 10 }
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">😵 Academic Burnout Tracker</h2>

      <div className="p-4 bg-white-100 border border-blue-300 rounded mb-6 italic text-center">
        {quote}
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block font-semibold">Energy: {energy}</label>
          <input type="range" min="0" max="10" value={energy} onChange={(e) => setEnergy(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label className="block font-semibold">Focus: {focus}</label>
          <input type="range" min="0" max="10" value={focus} onChange={(e) => setFocus(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label className="block font-semibold">Stress: {stress}</label>
          <input type="range" min="0" max="10" value={stress} onChange={(e) => setStress(Number(e.target.value))} className="w-full" />
        </div>
        <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded">
          Submit Check-In
        </button>
      </div>

      {assessment && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded text-center mb-6">
          <strong>📈 5-Day Assessment:</strong><br />
          {assessment}
        </div>
      )}

      <div className="mb-8">
        <h3 className="text-lg font-bold mb-2">📊 Mood Trend (Last 7 Days)</h3>
        {pastDates.length === 0 ? (
          <p className="text-gray-500">No check-ins yet.</p>
        ) : (
          <Line data={chartData} options={chartOptions} />
        )}
      </div>
    </div>
  );
}

export default BurnoutTracker;