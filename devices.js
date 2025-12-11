// api/devices.js
const fs = require('fs');
const path = require('path');

const ADMIN_PASS = 'stormy123'; // <-- CHANGE THIS (must match generate.js)
const DEV_FILE = path.join(process.cwd(), 'data', 'devices.json');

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
    const pass = (req.query.pass || '').toString();
    const action = (req.query.action || '').toString();
    const device = (req.query.device || '').toString();

    if (pass !== ADMIN_PASS) {
      return res.status(403).json({ success: false, message: 'Invalid admin password' });
    }

    const devices = readJSON(DEV_FILE, {});

    if (action === 'remove') {
      if (!device) return res.status(400).json({ success: false, message: 'No device id provided' });
      if (devices[device]) {
        delete devices[device];
        writeJSON(DEV_FILE, devices);
        return res.json({ success: true, message: 'Device removed' });
      } else {
        return res.json({ success: false, message: 'Device not found' });
      }
    }

    if (action === 'logoutAll') {
      writeJSON(DEV_FILE, {});
      return res.json({ success: true, message: 'All devices logged out' });
    }

    if (action === 'list') {
      return res.json({ success: true, devices });
    }

    return res.status(400).json({ success: false, message: 'Invalid action' });
  } catch (err) {
    console.error('devices error', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};