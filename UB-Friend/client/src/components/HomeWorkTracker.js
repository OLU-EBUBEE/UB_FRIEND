import React, { useState, useEffect } from 'react';

function HomeworkTracker() {
  const [homework, setHomework] = useState([]);
  const [form, setForm] = useState({
    title: '',
    course: '',
    due: '',
    description: ''
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [reminderMessage, setReminderMessage] = useState('');


  useEffect(() => {
  fetch('http://localhost:5000/api/homework')
    .then(res => res.json())
    .then(data => {
      setHomework(data);  
      const today = new Date();
      const isoToday = today.toISOString().split('T')[0];
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const isoTomorrow = tomorrow.toISOString().split('T')[0];

      const dismissed = localStorage.getItem('dismissedReminder');

      if (dismissed === isoToday) return; // already dismissed today
     let message = '';


      const dueToday = data.filter(item => item.due === today && !item.completed);
            const dueTomorrow = data.filter(item => item.due === isoTomorrow && !item.completed);

// Check if there are any tasks due today or tomorrow
      if (dueToday.length === 1) {
        message+=`📌 Reminder: “${dueToday[0].title}” is due today!`;
      } else if (dueToday.length > 1) {
        message+= `📌 You have ${dueToday.length} tasks due today.`;
      }
      //banner for tomorrow
       if (dueTomorrow.length === 1) {
        message += `🔔 Tomorrow: “${dueTomorrow[0].title}” is due.`;
      } else if (dueTomorrow.length > 1) {
        message += `🔔 Tomorrow: ${dueTomorrow.length} tasks are due.`;
      }

      if (message) {
        setReminderMessage(message);
      }
    }) 

    .catch(err => console.error('Failed to fetch homework:', err));
}, []); 

  const handleSubmit = () => {
    if (!form.title || !form.due) return alert("Title and due date are required.");

    if (editingIndex !== null) {
      fetch(`http://localhost:5000/api/homework/${editingIndex}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
        .then(res => res.json())
        .then(updated => {
          const newList = [...homework];
          newList[editingIndex] = updated;
          setHomework(newList);
          setForm({ title: '', course: '', due: '', description: '' });
          setEditingIndex(null);
        });
    } else {
      fetch('http://localhost:5000/api/homework', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
        .then(res => res.json())
        .then(data => {
          setHomework([...homework, data]);
          setForm({ title: '', course: '', due: '', description: '' });
        });
    }
  };

  const deleteHomework = (index) => {
    fetch(`http://localhost:5000/api/homework/${index}`, {
      method: 'DELETE'
    })
      .then(() => {
        const updated = homework.filter((_, i) => i !== index);
        setHomework(updated);
      });
  };

  const editHomework = (index) => {
    const item = homework[index];
    setForm({
      title: item.title,
      course: item.course,
      due: item.due,
      description: item.description
    });
    setEditingIndex(index);
  };

  const markComplete = (index) => {
    const updated = [...homework];
    updated[index].completed = !updated[index].completed;

    fetch(`http://localhost:5000/api/homework/${index}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: updated[index].completed })
    }).then(() => setHomework(updated));
  };

  // === Calendar Logic ===
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const getHomeworkByDay = (day) => {
    const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return homework.filter(item => item.due === dateString);
  };

  const calendarCells = [];
  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(<div key={`empty-${i}`} className="border h-28 p-2 bg-gray-50  dark:bg-gray-800   /* empty slots */
+                   dark:border-gray-600" />);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const assignments = getHomeworkByDay(day);
    calendarCells.push(
      <div key={`day-${day}`} className="border h-28 p-2 bg-white overflow-y-auto  dark:bg-gray-800   /* empty slots */
+                   dark:border-gray-600">
        <div className="font-semibold text-sm">{day}</div>
        {assignments.map((hw, index) => (
          <div key={index} className="text-xs mt-1 p-1 bg-pink-100 rounded dark:bg-pink-800 /* assignment pill */
+                       text-gray-900 dark:text-gray-100">{hw.title}</div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">📘 Homework Dashboard</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 ">
        {/* Calendar Section */}
        <div>
          <div className="flex justify-between items-center mb-2">
  <button
    onClick={() => {
      if (month === 0) {
        setMonth(11);
        setYear(year - 1);
      } else {
        setMonth(month - 1);
      }
    }}
    className="bg-gray-200 px-3 py-1 rounded  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100 "
  >
    ◀ Prev
  </button>

  <h3 className="text-lg font-semibold">
    📅 Calendar – {new Date(year, month).toLocaleString('default', { month: 'long' })} {year}
  </h3>

  <button
    onClick={() => {
      if (month === 11) {
        setMonth(0);
        setYear(year + 1);
      } else {
        setMonth(month + 1);
      }
    }}
    className="bg-gray-200 px-3 py-1 rounded  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
  >
    Next ▶
  </button>
</div>
{reminderMessage && (
  <div className="bg-pink-100 border border-red-300 text-red-800 px-4 py-3 rounded mb-4 flex justify-between items-center">
    <span>{reminderMessage}</span>
    <button
      onClick={() => {
         const today = new Date().toISOString().split('T')[0];
        localStorage.setItem('dismissedReminder', today);
        setReminderMessage('');
      }}
      className="ml-4 bg-yellow-200 px-2 py-1 rounded text-sm"
    >
      Dismiss
    </button>
  </div>
)}
          <div className="grid grid-cols-7 gap-px bg-gray-300 text-center text-sm font-semibold mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
              <div key={i} className="bg-white p-2 border-b  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">{d}</div>
            ))}
            {calendarCells}
          </div>
        </div>

        {/* To-do List Section */}
        <div>
          <h3 className="text-lg font-semibold mb-2">📝 To-Do List</h3>
          <div className="bg-white border p-4 rounded shadow mb-4 space-y-4  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
            <input
              type="text"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border rounded p-2  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
            />
            <input
              type="text"
              placeholder="Course (optional)"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="w-full border rounded p-2  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
            />
            <input
              type="date"
              value={form.due}
              onChange={(e) => setForm({ ...form, due: e.target.value })}
              className="w-full border rounded p-2  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
            />
            <textarea
              placeholder="Description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border rounded p-2  bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100"
            />
            <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded">
              {editingIndex !== null ? 'Update Homework' : 'Add Homework'}
            </button>
          </div>

          <ul className="space-y-3">
            {homework.map((item, index) => (
              <li
                key={index}
                className={
                  "p-3 border rounded " + (item.completed ? "bg-green-100 line-through" : "bg-white")
                }
              >
                <div className="flex justify-between items-center">
                  <div>
                    <strong>{item.title}</strong> {item.course && `(${item.course})`}
                    <div className="text-sm text-gray-600">{item.due}</div>
                    {item.description && <div className="text-sm text-gray-800 mt-1">{item.description}</div>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => markComplete(index)} className="text-sm bg-gray-200 px-2 py-1 rounded">
                      {item.completed ? "Undo" : "Mark Done"}
                    </button>
                    <button onClick={() => editHomework(index)} className="text-sm bg-yellow-200 px-2 py-1 rounded">Edit</button>
                    <button onClick={() => deleteHomework(index)} className="text-sm bg-red-200 px-2 py-1 rounded">Delete</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default HomeworkTracker;