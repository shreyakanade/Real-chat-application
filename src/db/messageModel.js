const db = require('./index');

const insertStmt = db.prepare(
  `INSERT INTO messages (username, text, status) VALUES (?, ?, ?)`
);
const selectAllStmt = db.prepare(
  `SELECT id, username, text, status, created_at as createdAt FROM messages ORDER BY id ASC`
);
const selectPaginatedStmt = db.prepare(
  `SELECT id, username, text, status, created_at as createdAt FROM messages ORDER BY id DESC LIMIT ? OFFSET ?`
);
const markDeliveredStmt = db.prepare(
  `UPDATE messages SET status = 'delivered' WHERE status = 'sent'`
);

function createMessage({ username, text, status = 'sent' }) {
  const info = insertStmt.run(username, text, status);
  return getMessageById(info.lastInsertRowid);
}

const selectByIdStmt = db.prepare(
  `SELECT id, username, text, status, created_at as createdAt FROM messages WHERE id = ?`
);

function getMessageById(id) {
  return selectByIdStmt.get(id);
}

function getAllMessages() {
  return selectAllStmt.all();
}

function getPaginatedMessages(limit = 50, offset = 0) {
  // returned newest-first from SQL; reverse to chronological order for the client
  return selectPaginatedStmt.all(limit, offset).reverse();
}

function markAllDelivered() {
  markDeliveredStmt.run();
}

module.exports = {
  createMessage,
  getAllMessages,
  getPaginatedMessages,
  markAllDelivered,
};
