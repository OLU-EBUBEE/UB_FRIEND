import React from 'react';
import { NavLink } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Sidebar = () => {
  const linkClass = ({ isActive }) =>
    'block px-4 py-2 rounded transition ' +
    (isActive ? 'bg-blue-600 text-white dark:text-gray-100 dark:bg-blue-800' : 'text-gray-700 dark:text-gray-100 hover:bg-blue-100 dark:hover:bg-blue-300');

  return (
    <div className="w-64 bg-white shadow-lg p-4 space-y-2bg-white dark:bg-gray-800
+              text-gray-900 dark:text-gray-100 ">
      <h1 className="text-xl font-bold text-blue-700 mb-6">UB Class Companion</h1>
      <Link to="/digest" className="...">📰 Daily Digest</Link>
      <NavLink to="/schedule" className={linkClass}>📅 My Schedule</NavLink>
      <NavLink to="/professors" className={linkClass}>🧠 Professor Summary</NavLink>
     {/*} <NavLink to="/memes" className={linkClass}>😂 UB Memes</NavLink>*/}
      <NavLink to="/food" className={linkClass}>🍽️ Food Ratings</NavLink>
      <NavLink to="/burnout" className={linkClass}>😵 Burnout Tracker</NavLink>
     {/* <NavLink to="/clubs" className={linkClass}>🛰️ Club Radar</NavLink> */}
      <NavLink to="/livecrowd" className={linkClass}>📍 LiveCrowd</NavLink>
      <NavLink to="/homework" className={linkClass}>📖 Homework Tracker</NavLink>
      <NavLink to="/study" className={linkClass}>📈 Study Tracker</NavLink>
      <NavLink to = "/quizzes" className={linkClass}>📝 Quiz Maker</NavLink>

      
    </div>
  );
};

export default Sidebar;