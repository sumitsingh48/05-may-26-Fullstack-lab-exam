const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// =============================================
//         MongoDB Connection
// =============================================
mongoose.connect('mongodb://localhost:27017/nodejs_project')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('DB Error:', err));

// =============================================
//   QUESTION 1 - URL Shortener Schema & Routes
// =============================================
const urlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortCode:   { type: String, required: true, unique: true },
  createdAt:   { type: Date, default: Date.now }
});

const Url = mongoose.model('Url', urlSchema);

// POST /shorten -> Shorten a URL
app.post('/shorten', async (req, res) => {
  const { originalUrl } = req.body;

  if (!originalUrl) {
    return res.status(400).json({ error: 'originalUrl is required' });
  }

  const shortCode = crypto.randomBytes(4).toString('hex');
  const newUrl = new Url({ originalUrl, shortCode });
  await newUrl.save();

  res.json({
    originalUrl,
    shortUrl: `http://localhost:3000/${shortCode}`
  });
});

// GET /:shortCode -> Redirect to original URL
app.get('/:shortCode', async (req, res) => {
  const { shortCode } = req.params;

  // Skip if it's the /table route
  if (shortCode === 'table') return;

  const found = await Url.findOne({ shortCode });

  if (!found) {
    return res.status(404).json({ message: 'Short URL not found' });
  }

  res.redirect(found.originalUrl);
});

// =============================================
//   QUESTION 2 - Dynamic Table with Pass/Fail
// =============================================
const students = [
  { name: "Aman", marks: 80 },
  { name: "Riya", marks: 45 },
  { name: "John", marks: 60 }
];

// GET /table -> Display student table with Result
app.get('/table', (req, res) => {
  const result = students.map(student => ({
    ...student,
    result: student.marks >= 50 ? 'Pass' : 'Fail'
  }));

  // HTML Table Response
  let html = `
    <html>
    <head>
      <title>Student Table</title>
      <style>
        body { font-family: Arial; padding: 30px; }
        table { border-collapse: collapse; width: 400px; }
        th, td { border: 1px solid #333; padding: 10px 20px; text-align: center; }
        th { background-color: #4CAF50; color: white; }
        .pass { color: green; font-weight: bold; }
        .fail { color: red; font-weight: bold; }
      </style>
    </head>
    <body>
      <h2>Student Result Table</h2>
      <table>
        <tr><th>Name</th><th>Marks</th><th>Result</th></tr>
  `;

  result.forEach(s => {
    html += `<tr>
      <td>${s.name}</td>
      <td>${s.marks}</td>
      <td class="${s.result.toLowerCase()}">${s.result}</td>
    </tr>`;
  });

  html += `</table></body></html>`;
  res.send(html);
});

// Also print table in console on startup
function printTableInConsole() {
  const result = students.map(s => ({
    ...s,
    result: s.marks >= 50 ? 'Pass' : 'Fail'
  }));

  console.log('\n--- QUESTION 2: Dynamic Table ---');
  console.log('+--------+-------+--------+');
  console.log('| Name   | Marks | Result |');
  console.log('+--------+-------+--------+');
  result.forEach(s => {
    console.log(`| ${s.name.padEnd(6)} | ${String(s.marks).padEnd(5)} | ${s.result.padEnd(6)} |`);
  });
  console.log('+--------+-------+--------+\n');
}

// =============================================
//              Start Server
// =============================================
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
  console.log('\n--- ROUTES ---');
  console.log('POST http://localhost:3000/shorten   -> URL Shortener');
  console.log('GET  http://localhost:3000/:shortCode -> Redirect');
  console.log('GET  http://localhost:3000/table      -> Student Table');
  printTableInConsole();
});
