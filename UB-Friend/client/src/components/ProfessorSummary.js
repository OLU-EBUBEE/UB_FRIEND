import React, { useState, useEffect } from 'react';

function ProfessorSummary() {
  const [course, setCourse] = useState('');
  const [professor, setProfessor] = useState('');
  const [review, setReview] = useState('');
  const [summary, setSummary] = useState('');
  const [kindness, setKindness] = useState(3);
  const [difficulty, setDifficulty] = useState(3);
  const [loading, setLoading] = useState(false);
  const [savedSummaries, setSavedSummaries] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedProfessor, setSelectedProfessor] = useState(null);
const [firstName, setFirstName] = useState('');
const [lastName,  setLastName]  = useState('');
  useEffect(() => {
    fetchSavedSummaries();
  }, []);

  const fetchSavedSummaries = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/professorsummary');
      const data = await res.json();
      setSavedSummaries(data);
    } catch (err) {
      console.error('Failed to fetch summaries', err);
    }
  };

  const getSummary = async (text) => {
    if (!text.trim()) return setSummary('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setSummary(data.summary || 'No summary returned.');
    } catch (err) {
      console.error('Error:', err);
      setSummary('❌ Error retrieving summary.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!review || !summary|| !course || !firstname || !lastname) return alert('Review and summary required');

    try {
      await fetch('http://localhost:5000/api/professorsummary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course: course.trim().toLowerCase(),
          professor: professor.trim(),
          review,
          summary,
          kindness,
          difficulty,
        }),
      });
      setCourse('');
      setFirstName('');
      setLastName('');
    
      setReview('');
      setSummary('');
      setKindness(3);
      setDifficulty(3);
      fetchSavedSummaries();
    } catch (err) {
      console.error('Failed to save summary', err);
    }
  };

  const handleReviewUpvote = async (index) => {
    try {
      await fetch(`http://localhost:5000/api/professorsummary/${index}/upvote`, {
        method: 'PATCH'
      });
      fetchSavedSummaries();
    } catch (err) {
      console.error('Upvote failed', err);
    }
  };

  const renderStarInput = (selected, setSelected) => (
    <div className="flex space-x-1 cursor-pointer text-2xl">
      {[1, 2, 3, 4, 5].map((val) => (
        <span
          key={val}
          onClick={() => setSelected(val)}
          className={val <= selected ? 'text-blue-400' : 'text-gray-300'}
        >★</span>
      ))}
    </div>
  );

  const renderStarRating = (value) => (
    <div className="text-blue-500 text-xl">
      {[...Array(5)].map((_, i) => (
        <span key={i} className={i < Math.round(value) ? 'text-blue-400' : 'text-gray-300'}>★</span>
      ))}
    </div>
  );

  const handleProfessorClick = (course, professor) => {
    setSelectedCourse(course);
    setSelectedProfessor(professor);
  };

  const backOneLevel = () => {
    if (selectedProfessor) {
      setSelectedProfessor(null);
    } else if (selectedCourse) {
      setSelectedCourse(null);
    }
  };

  // Grouping by course and professor
  
    const summaryList = savedSummaries;


  return (
    <div className="min-h-screen bg-gray-100 p-6 bg-white dark:bg-gray-800
+              text-gray-900 dark:text-gray-100">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-blue-700 bg-white dark:bg-gray-800
+              text-gray-900 dark:text-gray-100">Professor Insights Comparator</h1>
        <p className="text-lg text-gray-600 mt-2 bg-white dark:bg-gray-800
+              text-gray-900 dark:text-gray-100">Plan smarter. Choose better. Succeed easier.</p>
      </header>

      {/* Submission form */}
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl shadow mb-8 space-y-4 bg-white dark:bg-gray-800
+              text-gray-900 dark:text-gray-100">
        <input type="text" placeholder="Course name" value={course} onChange={(e) => setCourse(e.target.value)} className="flex-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 dark:bg-gray-700 rounded p-2" />
        <div className="flex gap-6">
        <input type="text" placeholder=" Professor's First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="flex-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded p-2" />
        <input type="text" placeholder=" Professor's Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="flex-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded " />
        </div>  
        <textarea placeholder="Type review here..." value={review} onChange={(e) => { setReview(e.target.value); getSummary(e.target.value); }} onInput={(e)=> {e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`;}} className="w-full border p-3 rounded min-h-[100px] resize-none overflow-hidden bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
        <div className="bg-gray-50 border p-3 rounded text-sm bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
          <h3 className="font-semibold mb-1">Summary</h3>
          {loading ? <p className="text-gray-500 italic">Loading...</p> :<p className="whitespace-pre-wrap break-words">{summary}</p>}
        </div>
        <div className="flex gap-6">
          <div><label className="block font-medium mb-1">Kindness</label>{renderStarInput(kindness, setKindness)}</div>
          <div><label className="block font-medium mb-1">Difficulty</label>{renderStarInput(difficulty, setDifficulty)}</div>
        </div>
        <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save Summary</button>
      </div>

      {/* Display summaries */}
      <div className="max-w-4xl mx-auto space-y-6">
        {!selectedCourse && !selectedProfessor && (
          [...new Set(summaryList.map(item => item.course.toLowerCase()))].map((courseKey, i) => (
            <div key={i} className="bg-white p-4 rounded shadow mb-3 cursor-pointer" onClick={() => setSelectedCourse(courseKey)}>
              <h3 className="text-xl font-bold text-black-700">{courseKey.toUpperCase()}</h3>
            </div>
          ))
        )}

        {selectedCourse && !selectedProfessor && summaryList
          .filter(item => item.course.toLowerCase() === selectedCourse)
          .map((prof, i) => {
            const avg = ((prof.avg_kindness + prof.avg_difficulty) / 2).toFixed(1);
            return (
              <div key={i} className="bg-white p-4 rounded shadow mb-3 cursor-pointer" onClick={() => handleProfessorClick(prof.course.toLowerCase(), prof.professor)}>
                <h4 className="text-lg font-semibold text-black-600">{prof.professor} — Overall: {isNaN(avg) ? 'N/A' : avg} {renderStarRating(avg)}</h4>
                <p className="text-sm text-gray-500">Click to see reviews</p>
              </div>
            );
          })}

        {selectedCourse && selectedProfessor && summaryList
          .filter(item => item.course.toLowerCase() === selectedCourse && item.professor.toLowerCase() === selectedProfessor.toLowerCase())
          .flatMap(item => item.summaries)
          .map((entry, i) => (
            <div key={i} className="bg-white p-4 rounded shadow mb-3">
              <p className="text-gray-800">{entry.review}</p>
              <div className="flex gap-4 items-center mt-2">
                <span>Kindness: {renderStarRating(entry.kindness)}</span>
                <span>Difficulty: {renderStarRating(entry.difficulty)}</span>
                <span>👍 {entry.upvotes}</span>
                <button onClick={() => handleReviewUpvote(entry._index)} className="ml-auto bg-blue-600 px-2 py-1 text-white rounded text-xs">Upvote 👍 </button>
              </div>
            </div>
          ))}

        {(selectedCourse || selectedProfessor) && (
          <button onClick={backOneLevel} className="mb-4 text-sm underline text-blue-500">
            ← Back
          </button>
        )}
      </div>
    </div>
  );
}

export default ProfessorSummary;
