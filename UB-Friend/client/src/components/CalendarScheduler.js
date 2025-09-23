import React, { useState, useEffect } from 'react';

const hours = Array.from({ length: 30 }, (_, i) => {
  const h = 8 + Math.floor(i / 2);
  const m = i % 2 === 0 ? '00' : '30';
  return `${h}:${m}`;
});
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

function Scheduler() {
  const [schedule, setSchedule] = useState({});

  useEffect(() => {
    fetch('http://localhost:5000/api/schedule')
      .then(res => res.json())
      .then(data => {
        const scheduleMap = {};
        data.forEach(cls => {
          const { day, start, end, ...rest } = cls;
          let i = hours.indexOf(start);
          const endIndex = hours.indexOf(end);
          while (i < endIndex) {
            scheduleMap[`${day}-${hours[i]}`] = { ...rest, span: endIndex - i, start, end, day, isStart: i === hours.indexOf(start) };
            i++;
          }
        });
        setSchedule(scheduleMap);
      });
  }, []);

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [editingKey, setEditingKey] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    color: '#60a5fa',
    start: '8:00',
    end: '9:00'
  });

  const timeToIndex = (time) => hours.indexOf(time);

  const handleAddOrUpdateClass = () => {
    const startIndex = timeToIndex(formData.start);
    const endIndex = timeToIndex(formData.end);
    const blockCount = endIndex - startIndex;

    if (blockCount <= 0) return alert("End time must be after start time");

    const newSchedule = { ...schedule };

    if (editingKey) {
      const { day, start, span } = editingKey;
      const startI = timeToIndex(start);
      for (let i = startI; i < startI + span; i++) {
        delete newSchedule[`${day}-${hours[i]}`];
      }
    }

    for (let i = startIndex; i < endIndex; i++) {
      const key = `${selectedSlot.day}-${hours[i]}`;
      if (newSchedule[key]) {
        alert("Time slot already occupied!");
        return;
      }
    }

    for (let i = startIndex; i < endIndex; i++) {
      const key = `${selectedSlot.day}-${hours[i]}`;
      newSchedule[key] = {
        name: formData.name,
        location: formData.location,
        color: formData.color,
        isStart: i === startIndex,
        span: blockCount,
        start: formData.start,
        end: formData.end,
        day: selectedSlot.day
      };
    }

    setSchedule(newSchedule);

    const grouped = Object.values(newSchedule)
      .filter((v, i, arr) => i === arr.findIndex(o => o.start === v.start && o.day === v.day))
      .map(({ name, location, color, start, end, day }) => ({ name, location, color, start, end, day }));

    fetch('http://localhost:5000/api/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schedule: grouped }),
    });

    setFormData({ name: '', location: '', color: '#60a5fa', start: '8:00', end: '9:00' });
    setSelectedSlot(null);
    setEditingKey(null);
  };

  const handleDeleteClass = () => {
    if (!editingKey) return;
    const newSchedule = { ...schedule };
    const { day, start, span } = editingKey;
    const startIndex = timeToIndex(start);
    for (let i = startIndex; i < startIndex + span; i++) {
      delete newSchedule[`${day}-${hours[i]}`];
    }
    setSchedule(newSchedule);

    const grouped = Object.values(newSchedule)
      .filter((v, i, arr) => i === arr.findIndex(o => o.start === v.start && o.day === v.day))
      .map(({ name, location, color, start, end, day }) => ({ name, location, color, start, end, day }));

    fetch('http://localhost:5000/api/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schedule: grouped }),
    });

    setSelectedSlot(null);
    setEditingKey(null);
  };

  const openEditForm = (day, hour, data) => {
    setFormData({
      name: data.name,
      location: data.location,
      color: data.color,
      start: hour,
      end: hours[hours.indexOf(hour) + data.span]
    });
    setSelectedSlot({ day });
    setEditingKey({ day, start: hour, span: data.span });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">📅 Weekly Class Schedule</h2>
      <div className="overflow-x-auto">
        <div className="grid grid-cols-6 gap-px bg-gray-300">
          <div className="bg-white p-2 font-bold text-center bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
">Time</div>
          {days.map(day => (
            <div key={day} className="bg-white p-2 font-bold text-center bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">{day}</div>
          ))}
          {hours.map((hour) => (
            <React.Fragment key={hour}>
              <div className="bg-white text-center text-sm p-2 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">{hour}</div>
              {days.map(day => {
                const key = `${day}-${hour}`;
                const data = schedule[key];
                return (
                  <div
                    key={key}
                    className="bg-white h-16 border border-gray-200 relative cursor-pointer hover:bg-blue-50 dark:bg-gray-800   /* empty slots */
+                   dark:border-gray-600 "
                    onClick={() => {
                      if (data && data.isStart) openEditForm(day, hour, data);
                      else setSelectedSlot({ day });
                    }}
                  >
                    {data && data.isStart && (
                      <div
                        className="absolute inset-1 rounded text-white text-xs p-1 z-10"
                        style={{ backgroundColor: data.color, height: `${data.span * 4}rem` }}
                      >
                        <div className="font-semibold">{data.name}</div>
                        <div>{data.location}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {selectedSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-[300px] space-y-4 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
            <h3 className="text-lg font-bold text-center">
              {editingKey ? 'Edit Class' : 'Add Class'} – {selectedSlot.day}
            </h3>
            <input type="text" placeholder="Class name" value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border rounded px-3 py-2 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100" />
            <input type="text" placeholder="Location" value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full border rounded px-3 py-2 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100" />
            <div className="flex items-center gap-2">
              <label className="text-sm">Color:</label>
              <input type="color" value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <div className="flex flex-col">
                <label className="text-sm">Start:</label>
                <select value={formData.start} onChange={(e) => setFormData({ ...formData, start: e.target.value })} className="border rounded px-2 py-1 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
                  {hours.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-sm">End:</label>
                <select value={formData.end} onChange={(e) => setFormData({ ...formData, end: e.target.value })} className="border rounded px-2 py-1 bg-white dark:bg-gray-700
+              text-gray-900 dark:text-gray-100">
                  {hours.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-between">
              {editingKey && (
                <button onClick={handleDeleteClass} className="px-3 py-1 bg-red-600 text-black rounded dark:bg-red-900
+              text-gray-900 dark:text-gray-100">
                  Delete
                </button>
              )}
              <div className="flex gap-2">
                <button onClick={() => { setSelectedSlot(null); setEditingKey(null); }} className="px-3 py-1 bg-gray-200 rounded dark:bg-gray-600
+              text-gray-900 dark:text-gray-100">
                  Cancel
                </button>
                <button onClick={handleAddOrUpdateClass} className="px-3 py-1 bg-blue-600 text-black rounded dark:bg-blue-900
+              text-gray-900 dark:text-gray-100">
                  {editingKey ? 'Update' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Scheduler;