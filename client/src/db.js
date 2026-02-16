import Dexie from "dexie";

export const db = new Dexie("EchoMessengerDB");

db.version(1).stores({
  // _id = server id (string). Index by room for filtering, createdAt for sort
  messages: "&_id, room, createdAt",
  // Cache of "other users" list keyed by _id, refreshed when we fetch allusers
  users: "&_id, username",
});

const MESSAGES_PAGE_SIZE = 50;

/**
 * Get the last N messages for a room from local DB (instant).
 * @param {string} room
 * @param {number} limit
 * @returns {Promise<Array>}
 */
export async function getMessagesForRoom(room, limit = MESSAGES_PAGE_SIZE) {
  const list = await db.messages.where("room").equals(room).sortBy("createdAt");
  return list.slice(-limit);
}

function normalizeMessage(m) {
  if (!m?._id) return null;
  return { ...m, _id: String(m._id) };
}

/**
 * Upsert messages (from server). Merges by _id.
 * @param {Array} messages
 */
export async function putMessages(messages) {
  if (!messages?.length) return;
  const normalized = messages.map(normalizeMessage).filter(Boolean);
  if (normalized.length) await db.messages.bulkPut(normalized);
}

/**
 * Add or update a single message (e.g. from receive_message).
 * @param {object} message
 */
export async function putMessage(message) {
  const m = normalizeMessage(message);
  if (!m) return;
  await db.messages.put(m);
}

/**
 * Mark all messages in a room as seen (status 2). Updates local DB.
 * @param {string} room
 */
export async function markRoomMessagesSeen(room) {
  const list = await db.messages.where("room").equals(room).toArray();
  const updates = list.filter((m) => m.status !== 2).map((m) => ({ ...m, status: 2 }));
  if (updates.length) await db.messages.bulkPut(updates);
}

/**
 * Get cached user list (for current user's "all users").
 * @returns {Promise<Array>}
 */
export async function getCachedUsers() {
  return db.users.toArray();
}

/**
 * Replace cached users (after API fetch).
 * @param {Array} users
 */
export async function setCachedUsers(users) {
  await db.users.clear();
  if (users?.length) await db.users.bulkAdd(users);
}

/**
 * Clear all data (e.g. on logout).
 */
export async function clearAll() {
  await db.messages.clear();
  await db.users.clear();
}
