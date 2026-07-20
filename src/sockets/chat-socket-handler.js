import { userModel } from "../modules/user/user-model.js";
import { conversationSvc } from "../modules/conversation/conversation-service.js";
import { chatSvc } from "../modules/chat/chat-service.js";
import { addSocket, removeSocket, isOnline } from "./presence-store.js";
import { conversationRoom } from "./room-helpers.js";

// Wraps a handler so a bad payload/DB error doesn't crash the socket connection,
// and instead reports back to the sender (and, if the client passed one, the ack callback).
const safeHandler = (socket, handler) => {
  return async (payload, callback) => {
    try {
      await handler(payload, callback);
    } catch (exception) {
      const errorPayload = {
        message: exception.message || "Something went wrong",
        statusCode: exception.statusCode || 500,
      };
      socket.emit("socketError", errorPayload);
      if (typeof callback === "function") callback({ ok: false, error: errorPayload });
    }
  };
};

export const registerChatSocketHandlers = (io, socket) => {
  const user = socket.user;
  const userId = user._id.toString();

  const setupPresence = async () => {
    const isFirstConnection = addSocket(userId, socket.id);

    // Always keep this device in its own room, useful for direct server -> user pushes
    // (e.g. notifications) regardless of which conversation rooms it has joined.
    socket.join(`user:${userId}`);

    // Auto-join every conversation this user belongs to so messages/typing/reactions
    // land on their socket without a separate "joinConversation" round trip per chat.
    const conversations = await conversationSvc.listUserConversations(userId);
    conversations.forEach((conversation) => socket.join(conversationRoom(conversation._id)));

    if (isFirstConnection) {
      await userModel.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
      conversations.forEach((conversation) => {
        socket.to(conversationRoom(conversation._id)).emit("userOnline", { userId });
      });
    }
  };

  setupPresence().catch((exception) => {
    socket.emit("socketError", { message: "Failed to initialize connection", statusCode: 500 });
  });

  // --- Room management -----------------------------------------------------

  socket.on(
    "joinConversation",
    safeHandler(socket, async ({ conversationId }, callback) => {
      const conversation = await conversationSvc.getRawConversationById(conversationId);
      conversationSvc.assertParticipant(conversation, userId);
      socket.join(conversationRoom(conversationId));
      if (typeof callback === "function") callback({ ok: true });
    })
  );

  socket.on("leaveConversation", ({ conversationId }) => {
    socket.leave(conversationRoom(conversationId));
  });

  // --- Messaging -------------------------------------------------------------

  socket.on(
    "sendMessage",
    safeHandler(socket, async ({ conversationId, message, replyTo }, callback) => {
      const chat = await chatSvc.createMessage({ conversationId, senderId: userId, message, replyTo });

      io.to(conversationRoom(conversationId)).emit("newMessage", chat);
      if (typeof callback === "function") callback({ ok: true, data: chat });
    })
  );

  socket.on(
    "editMessage",
    safeHandler(socket, async ({ messageId, message }, callback) => {
      const chat = await chatSvc.editMessage(messageId, userId, message);
      io.to(conversationRoom(chat.conversation)).emit("messageEdited", chat);
      if (typeof callback === "function") callback({ ok: true, data: chat });
    })
  );

  socket.on(
    "deleteMessage",
    safeHandler(socket, async ({ messageId }, callback) => {
      const chat = await chatSvc.deleteMessage(messageId, userId);
      io.to(conversationRoom(chat.conversation)).emit("messageDeleted", { _id: chat._id, conversation: chat.conversation });
      if (typeof callback === "function") callback({ ok: true });
    })
  );

  socket.on(
    "reactMessage",
    safeHandler(socket, async ({ messageId, emoji }, callback) => {
      const message = await chatSvc.getMessageById(messageId);
      const conversation = await conversationSvc.getRawConversationById(message.conversation);
      conversationSvc.assertParticipant(conversation, userId);

      const chat = await chatSvc.toggleReaction(messageId, userId, emoji);
      io.to(conversationRoom(chat.conversation)).emit("messageReaction", chat);
      if (typeof callback === "function") callback({ ok: true, data: chat });
    })
  );

  socket.on(
    "messageRead",
    safeHandler(socket, async ({ conversationId }, callback) => {
      const conversation = await conversationSvc.getRawConversationById(conversationId);
      conversationSvc.assertParticipant(conversation, userId);

      const result = await chatSvc.markConversationAsRead(conversationId, userId);
      io.to(conversationRoom(conversationId)).emit("messagesRead", result);
      if (typeof callback === "function") callback({ ok: true });
    })
  );

  // --- Typing indicators -------------------------------------------------------------

  socket.on("typing", ({ conversationId }) => {
    socket.to(conversationRoom(conversationId)).emit("typing", { conversationId, userId });
  });

  socket.on("stopTyping", ({ conversationId }) => {
    socket.to(conversationRoom(conversationId)).emit("stopTyping", { conversationId, userId });
  });

  // --- Presence -------------------------------------------------------------

  socket.on("getOnlineStatus", ({ userId: targetUserId }, callback) => {
    if (typeof callback === "function") callback({ ok: true, online: isOnline(targetUserId) });
  });

  // --- Disconnect -------------------------------------------------------------

  socket.on("disconnect", async () => {
    const wentOffline = removeSocket(userId, socket.id);
    if (!wentOffline) return;

    const lastSeen = new Date();
    await userModel.findByIdAndUpdate(userId, { isOnline: false, lastSeen });

    const conversations = await conversationSvc.listUserConversations(userId);
    conversations.forEach((conversation) => {
      io.to(conversationRoom(conversation._id)).emit("userOffline", { userId, lastSeen });
    });
  });
};
