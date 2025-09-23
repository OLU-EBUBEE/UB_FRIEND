import React, { useState, useEffect } from 'react';

const locations = [
  "Capen Café", "One World Cafe", "Pistachio’s", "Au Bon Pain",
  "C3 Dining Hall", "Governors Dining", "Ellicott Food Court",
  "The Bowl", "Tim Hortons",
];

function FoodRatings() {
  const [ratings, setRatings] = useState([]);
  const [locationFilter, setLocationFilter] = useState([]); // ✅ Fixed: array
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [form, setForm] = useState({
    name: '', foodItem: '', rating: 5, comment: ''
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/food')
      .then(res => res.json())
      .then(data => setRatings(data))
      .catch(err => console.error('Error fetching food data:', err));
  }, []);

  const handleSubmit = () => {
    if (!form.name || form.rating < 1 || form.rating > 5) return alert("Please select a place and valid rating.");

    fetch('http://localhost:5000/api/food', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(() => {
  setForm({ name: '', foodItem: '', rating: 5, comment: '' });
  return fetch('http://localhost:5000/api/food')
    .then(res => res.json())
    .then(data => setRatings(data));
});
  };

  const filteredRatings = ratings
    .filter(entry => {
      const inLocation =
        locationFilter.length === 0 || locationFilter.some(loc => entry.name?.startsWith(loc)); // ✅ Safe
      const matchesSearch =
        !searchTerm || entry.foodItem?.toLowerCase().includes(searchTerm.toLowerCase()); // ✅ Safe
      return inLocation && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.avg_rating - a.avg_rating;
      if (sortBy === 'reviews') return b.total_reviews - a.total_reviews;
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">🍽️ UB Food Rating Board</h2>

      <div className="card space-y-4">
        <select
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border p-2 rounded  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
        >
          <option value="">Select Food Location</option>
          {locations.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Name of the meal (e.g. Chicken Wrap)"
          value={form.foodItem}
          onChange={(e) => setForm({ ...form, foodItem: e.target.value })}
          className="w-full border p-2 rounded  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
        />

        <div className="flex items-center gap-2 gap-y-4">
          <label className="text-sm">Rating:</label>
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: parseInt(e.target.value) })}
            className="border rounded px-2 py-1  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
          >
            {[5, 4, 3, 2, 1].map(val => (
              <option key={val} value={val}>{val} ★</option>
            ))}
          </select>
        </div>

        <textarea
          placeholder="Leave a quick comment (optional)"
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
          className="w-full border p-2 rounded  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
        />

        <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded dark:bg-blue-800 ">
          Submit Rating
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-start gap-6 mb-6">
        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-1">Filter by Location</label>
          <div className="flex flex-wrap gap-3">
            {locations.map(loc => (
              <label key={loc} className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  value={loc}
                  checked={locationFilter.includes(loc)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setLocationFilter(prev =>
                      checked ? [...prev, loc] : prev.filter(l => l !== loc)
                    );
                  }}
                />
                {loc}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col flex-1 min-w-[200px]">
          <label className="text-sm font-semibold mb-1">Search Meal</label>
          <input
            type="text"
            placeholder="e.g. Chicken Wrap"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border rounded px-3 py-2  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-1">Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded px-3 py-2 min-w-[180px]  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
          >
            <option value="rating">⭐ Highest Rated</option>
            <option value="reviews">🗳️ Most Reviewed</option>
            <option value="name">🔤 Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Ratings Display */}
      <div className="space-y-4">
        {filteredRatings.length === 0 ? (
          <div className="text-gray-600 italic text-center py-8">
            😕 No results found for the selected filters or search.
          </div>
        ) : (
          filteredRatings.map((entry, idx) => (
            <div key={idx} className="border p-4 rounded bg-white shadow">
              <h3 className="font-bold text-lg">{entry.name}</h3>
              <p className="text-yellow-600 font-semibold">
                {'★'.repeat(Math.round(entry.avg_rating))} ({entry.avg_rating})
              </p>
              <p className="text-sm text-gray-600">Total Reviews: {entry.total_reviews}</p>
              {entry.comments.length > 0 && (
                <ul className="mt-2 list-disc list-inside text-sm text-gray-800">
                  {entry.comments.map((cmt, i) => (
                    <li key={i}>{cmt}</li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default FoodRatings;
