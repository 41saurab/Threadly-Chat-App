// In-memory map of userId -> Set<socketId>. A user can have more than one
// socket connected at once (e.g. web + mobile), so we only consider them
// "offline" once their last socket disconnects.
//
// NOTE: this is per-process. If you ever run multiple server instances behind
// a load balancer, swap this for a shared store (e.g. Redis + the
// socket.io-redis adapter) so presence and room broadcasts work across
// instances.
const userSockets = new Map();

export const addSocket = (userId, socketId) => {
  const key = userId.toString();
  if (!userSockets.has(key)) {
    userSockets.set(key, new Set());
  }
  userSockets.get(key).add(socketId);

  // returns true if this was the user's first active connection
  return userSockets.get(key).size === 1;
};

export const removeSocket = (userId, socketId) => {
  const key = userId.toString();
  const sockets = userSockets.get(key);
  if (!sockets) return true;

  sockets.delete(socketId);

  const wentOffline = sockets.size === 0;
  if (wentOffline) {
    userSockets.delete(key);
  }

  return wentOffline;
};

export const isOnline = (userId) => userSockets.has(userId.toString());

export const getSocketIds = (userId) => Array.from(userSockets.get(userId.toString()) || []);

export const getOnlineUserIds = () => Array.from(userSockets.keys());
