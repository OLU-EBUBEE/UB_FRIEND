import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Sidebar           from './components/Sidebar';
import Scheduler         from './components/CalendarScheduler';
import ProfessorSummary  from './components/ProfessorSummary';
import UBMemes           from './components/UBMemes';
import FoodRatings       from './components/FoodRatings';
import BurnoutTracker    from './components/BurnoutTracker';
import ClubRadar         from './components/ClubRadar';
import LiveCrowd         from './components/LiveCrowd';
import HomeWorkTracker   from './components/HomeWorkTracker';
import DailyDigest       from './components/DailyDigest';
import StudyTracker      from './components/StudyTracker';
import DarkModeToggle    from './components/DarkModeToggle';
import QuizMaker         from './components/QuizMaker';

import FeedbackModal     from './components/FeedbackModal';
import ThankYou          from './components/Thankyou';     // new

function App() {
  const [showFeedback, setShowFeedback] = useState(false);

  return (
    <Router>
      <div className="min-h-screen flex flex-col">

        {/* ── top bar ─────────────────────────────────────────── */}
        <header className="
          flex items-center justify-between
          p-4 border-b
          bg-white      dark:bg-gray-800
          text-gray-900 dark:text-gray-100
        ">
          <h1 className="text-2xl font-bold">UB Companion</h1>

          <div className="flex items-center gap-4">
            <DarkModeToggle />

            <div className="bg-gray-100 dark:bg-gray-900
                text-gray-900 dark:text-gray-100 flex flex-col">
  {/* header + sidebar + routes … */}
</div>

            <button
              onClick={() => setShowFeedback(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded"
            >
              💬 Feedback
            </button>
          </div>
        </header>

        {/* feedback modal */}
        <FeedbackModal open={showFeedback} onClose={() => setShowFeedback(false)} />

        {/* ── sidebar + pages ────────────────────────────────── */}
        <div className="flex flex-1">
          <Sidebar />

          <main className="flex-grow p-6
                           bg-gray-100 dark:bg-gray-900
                           text-gray-900 dark:text-gray-100">
            <Routes>
              <Route path="/"            element={<Navigate to="/schedule" />} />
              <Route path="/schedule"    element={<Scheduler />} />
              <Route path="/professors"  element={<ProfessorSummary />} />
              <Route path="/memes"       element={<UBMemes />} />
              <Route path="/food"        element={<FoodRatings />} />
              <Route path="/burnout"     element={<BurnoutTracker />} />
              <Route path="/clubs"       element={<ClubRadar />} />
              <Route path="/livecrowd"   element={<LiveCrowd />} />
              <Route path="/homework"    element={<HomeWorkTracker />} />
              <Route path="/digest"      element={<DailyDigest />} />
              <Route path="/study"       element={<StudyTracker />} />
              <Route path="/quizzes"     element={<QuizMaker />} />

              {/* thank-you page for feedback */}
              <Route path="/thanks"      element={<ThankYou />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
