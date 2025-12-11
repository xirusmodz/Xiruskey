// api/generate.js
const fs = require('fs');
const path = require('path');

const ADMIN_PASS = 'stormy123'; // <-- CHANGE THIS
const KEYS_FILE = path.join(process.cwd(), 'data', 'keys.json');

function readJSON(file, fallback) {
  try {
    const txt = fs.readFileSync(file, 'utf8');
    return JSON.parse(txt || 'null') || fallback;
  } catch (e) {
    return fallback;
  }
}
function writeJSON(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
}
function genSegment(len = 4) {
  // simple friendly segment generator
  return Math.random().toString(36).substring(2, 2 + len).toUpperCase();
}

module.exports = (req, res) => {
  try {
    const pass = (req.query.pass || '').toString();
    if (pass !== ADMIN_PASS) {
      return res.status(403).json({ success: false, message: 'Invalid admin password' });
    }

    const days = Math.max(1, parseInt(req.query.days || '30', 10) || 30);
    const key = `XIRUS-${genSegment(4)}-${genSegment(4)}-${genSegment(4)}`;

    const keys = readJSON(KEYS_FILE, []);
    const expiry = Date.now() + days * 24 * 60 * 60 * 1000;

    keys.push({
      key,
      created_at: new Date().toISOString(),
      expiry
    });

    writeJSON(KEYS_FILE, keys);

    return res.json({ success: true, key, expires_at: new Date(expiry).toISOString(), message: 'Key generated' });
  } catch (err) {
    console.error('generate error', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};