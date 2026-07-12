const fs = require('fs');
const path = require('path');

const defaultDbFile = path.join(__dirname, '..', 'data', 'db.json');

function getDbFile() {
  return process.env.DB_FILE || defaultDbFile;
}

function ensureDbFile() {
  const dbFile = getDbFile();
  const directory = path.dirname(dbFile);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }

  if (!fs.existsSync(dbFile)) {
    fs.writeFileSync(
      dbFile,
      JSON.stringify({ events: [], participants: [], enrollments: [] }, null, 2),
      'utf8'
    );
  }
}

function readDb() {
  ensureDbFile();
  const content = fs.readFileSync(getDbFile(), 'utf8');
  return JSON.parse(content);
}

function writeDb(db) {
  ensureDbFile();
  fs.writeFileSync(getDbFile(), JSON.stringify(db, null, 2), 'utf8');
}

function nextId(items) {
  if (!items.length) return 1;
  return Math.max(...items.map((item) => Number(item.id) || 0)) + 1;
}

module.exports = { readDb, writeDb, nextId };
