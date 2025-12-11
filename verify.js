// api/verify.js
const fs = require('fs');
const path = require('path');

const KEYS_FILE = path.join(process.cwd(), 'data', 'keys.json');
const DEV_FILE  = path.join(process.cwd(), 'data', 'devices.json');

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

module.exports = (req, res) => {
  try {
    const key = (req.query.key || '').toString().trim();
    const device = req.query.device ? req.query.device.toString().trim() : null;

    if (!key) {
      return res.status(400).json({ success: false, message: 'No key provided' });
    }

    const keys = readJSON(KEYS_FILE, []);
    const found = keys.find(k => k.key === key);

    if (!found) {
      return res.json({ success: false, message: 'Invalid key' });
    }

    // expiry check
    if (found.expiry && Date.now() > found.expiry) {
      return res.json({ success: false, message: 'Key expired' });
    }

    // register device optionally
    if (device) {
      const devices = readJSON(DEV_FILE, {});
      devices[device] = {
        key: key,
        lastSeen: new Date().toISOString(),
        active: true
      };
      writeJSON(DEV_FILE, devices);
    }

    return res.json({ success: true, message: 'Key valid' });
  } catch (err) {
    console.error('verify error', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};