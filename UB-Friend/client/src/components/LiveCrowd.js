import React, { useEffect, useState } from 'react';

const locations = ['Alumni Arena(Fitness Centre)', 'Capen Library', 'Lockwood Library', 'Ellicott Dining', 'Goodyear Dining'];

const crowdLevels = {
  crowded: '🔥 Crowded',
  normal: '😎 Normal',
  empty: '💤 Empty'
};

function LiveCrowd() {
  const [location, setLocation] = useState(locations[0]);
  const [votes, setVotes] = useState({});

  const fetchVotes = () => {
    fetch('http://localhost:5000/api/crowd')
      .then(res => res.json())
      .then(data => setVotes(data))
      .catch(err => console.error('Failed to fetch votes:', err));
  };

  useEffect(() => {
    fetchVotes();
    const interval = setInterval(fetchVotes, 30000); // refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleVote = (level) => {
    fetch('http://localhost:5000/api/crowd', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location, level })
    })
      .then(() => fetchVotes())
      .catch(err => console.error('Vote submission failed:', err));
  };

  const currentTally = votes[location] || { crowded: 0, normal: 0, empty: 0 };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">📍 UB LiveCrowd Check</h2>

      <div className="mb-4">
        <label className="block mb-1 font-semibold">Select a location:</label>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full p-2 border rounded  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
        >
          {locations.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      <div className="mb-6">
        <label className="block mb-2 font-semibold">How is it right now?</label>
        <div className="flex gap-4">
          {Object.entries(crowdLevels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => handleVote(key)}
              className="px-4 py-2 bg-blue-100 hover:bg-blue-200 rounded text-lg  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded p-4 shadow  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100 ">
        <h3 className="text-lg font-semibold mb-2  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">Current Vibe at {location}</h3>
        <div className="text-sm text-gray-800  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
          🔥 Crowded: {currentTally.crowded}<br />
          😎 Normal: {currentTally.normal}<br />
          💤 Empty: {currentTally.empty}
        </div>
        <p className="text-xs text-gray-500 mt-2  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">* Based on check-ins from the last 30 minutes</p>
      </div>
    </div>
  );
}

export default LiveCrowd;