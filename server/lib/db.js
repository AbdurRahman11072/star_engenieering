const fs = require('fs');
const path = require('path');
const { envConfig } = require('../app/config/envConfig');

const { DATA_FILE, SEED_FILE } = envConfig;

/** Reads the CMS JSON store. */
function readDb() {
  if (!fs.existsSync(DATA_FILE)) {
    if (fs.existsSync(SEED_FILE)) {
      fs.copyFileSync(SEED_FILE, DATA_FILE);
    } else {
      throw new Error('CMS database not initialized. Run `npm run seed` first.');
    }
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

/** Writes the CMS JSON store atomically (temp file + rename) to avoid torn writes. */
function writeDb(data) {
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE);
}

/** Reads the factory-default snapshot used by "reset page". */
function readSeedDb() {
  if (!fs.existsSync(SEED_FILE)) return null;
  return JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
}

module.exports = { readDb, writeDb, readSeedDb };
