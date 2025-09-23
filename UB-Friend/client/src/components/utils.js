function calculateStreaks(logs) {
  const sorted = [...logs]
    .filter(e => e.minutes > 0)
    .map(e => e.date)
    .sort((a, b) => new Date(b) - new Date(a));

  const uniqueDays = [...new Set(sorted)];

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;
  let prevDate = null;

  for (let i = 0; i < uniqueDays.length; i++) {
    const date = new Date(uniqueDays[i]);
    if (i === 0) {
      if (
        new Date().toDateString() === date.toDateString() ||
        new Date(Date.now() - 86400000).toDateString() === date.toDateString()
      ) {
        streak = 1;
      }
      prevDate = date;
      continue;
    }

    const expected = new Date(prevDate);
    expected.setDate(expected.getDate() - 1);
    if (date.toDateString() === expected.toDateString()) {
      streak += 1;
    } else {
      break;
    }

    prevDate = date;
  }

  currentStreak = streak;

  // Calculate longest
  let temp = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1]);
    const curr = new Date(uniqueDays[i]);
    const expected = new Date(prev);
    expected.setDate(expected.getDate() - 1);
    if (curr.toDateString() === expected.toDateString()) {
      temp += 1;
      longestStreak = Math.max(longestStreak, temp);
    } else {
      temp = 1;
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);

  return { currentStreak, longestStreak };
}
