// Checks every question file before deploy: valid JS, valid answer indexes, no duplicate options or topic ids,
// and no answer that can be guessed from option length alone.
// Run locally with: node scripts/validate.js
const path = require('path');
global.window = global;

const files = ['_init', 'foundations', 'languages', 'infra', 'devops', 'architecture', 'ai'];
for (const f of files) require(path.join(__dirname, '..', 'data', f + '.js'));

// Length tells. With four options of similar length the correct one is the longest about 25% of the time.
// Fail a topic where it is the strictly longest in more than MAX_LONGEST_SHARE of its questions.
const MAX_LONGEST_SHARE = 0.45;
// Fail a question whose correct option is more than MAX_RATIO times the length of its longest wrong option.
const MAX_RATIO = 1.6;
// Skip the ratio check when every option is shorter than this (e.g. "O(n)" vs "O(n log n)", or four commands).
const SHORT_OPTION = 25;

const errors = [];
const ids = new Set();
let total = 0;

for (const t of window.TOPICS) {
  if (ids.has(t.id)) errors.push(`Duplicate topic id: ${t.id}`);
  ids.add(t.id);
  if (!t.qs.length) errors.push(`${t.id}: no questions`);
  const longest = [];
  t.qs.forEach((q, i) => {
    const where = `${t.id} question ${i + 1}`;
    if (!q.q) errors.push(`${where}: missing question text`);
    if (!Array.isArray(q.o) || q.o.length < 2) errors.push(`${where}: needs at least 2 options`);
    else {
      if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length)) errors.push(`${where}: answer index ${q.a} is out of range`);
      else {
        const right = q.o[q.a].length;
        const maxWrong = Math.max(...q.o.filter((_, j) => j !== q.a).map(s => s.length));
        if (right > maxWrong) longest.push(i + 1);
        const allShort = q.o.every(s => s.length < SHORT_OPTION);
        if (!allShort && right > MAX_RATIO * maxWrong) {
          errors.push(`${where}: correct option is ${(right / maxWrong).toFixed(2)}x the longest wrong option (max ${MAX_RATIO}x); make the wrong options as specific as the right one`);
        }
      }
      if (new Set(q.o).size !== q.o.length) errors.push(`${where}: duplicate options`);
    }
    if (!q.e) errors.push(`${where}: missing explanation`);
  });
  if (t.qs.length && longest.length / t.qs.length > MAX_LONGEST_SHARE) {
    errors.push(`${t.id}: correct option is the longest in ${longest.length} of ${t.qs.length} questions (max ${Math.round(MAX_LONGEST_SHARE * 100)}%): questions ${longest.join(', ')}`);
  }
  total += t.qs.length;
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${window.TOPICS.length} topics, ${total} questions`);
