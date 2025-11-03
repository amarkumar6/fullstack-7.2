const fs = require('fs');
const path = require('path');
const dbPath = path.join(__dirname, '../data/db.json');

function readDB() {
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function startTransaction() {
  const db = readDB();
  const snapshot = JSON.parse(JSON.stringify(db)); // clone for rollback
  return {
    db,
    snapshot,
    debit(user, amount) {
      if (this.db[user] < amount) throw new Error(`${user} has insufficient funds`);
      this.db[user] -= amount;
    },
    credit(user, amount) {
      this.db[user] = (this.db[user] || 0) + amount;
    }
  };
}

function commitTransaction(tx) {
  writeDB(tx.db);
}

function rollbackTransaction(tx) {
  writeDB(tx.snapshot);
}

module.exports = { startTransaction, commitTransaction, rollbackTransaction };
