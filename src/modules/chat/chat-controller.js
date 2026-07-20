import httpResponseMessage from "../../constants/http-response-message.js";
import { chatSvc } from "./chat-service.js";
import { conversationSvc } from "../conversation/conversation-service.js";
import { getIO } from "../../sockets/socket-config.js";
import { conversationRoom } from "../../sockets/room-helpers.js";

class ChatController {
  // GET /chat/:conversationId?page=&limit=
  listMessages = async (req, res, next) => {
    try {
      const { conversationId } = req.params;
      const conversation = await conversationSvc.getRawConversationById(conversationId);
      conversationSvc.assertParticipant(conversation, req.loggedInUser._id);

      const result = await chatSvc.listMessagesByConversation(conversationId, {
        page: req.query.page,
        limit: req.query.limit,
      });

      res.json({
        status: httpResponseMessage.chat.listSuccess,
        message: "Messages fetched successfully",
        data: result.messages,
        options: { pagination: result.pagination },
      });
    } catch (exception) {
      next(exception);
    }
  };

  // POST /chat/:conversationId  (REST fallback for sending — the socket "sendMessage" event is the primary path)
  createMessage = async (req, res, next) => {
    try {
      const { conversationId } = req.params;
      const chat = await chatSvc.createMessage({
        conversationId,
        senderId: req.loggedInUser._id,
        message: req.body.message,
        replyTo: req.body.replyTo || null,
      });

      // Keep sockets in sync even when the message came in over REST.
      getIO()?.to(conversationRoom(conversationId)).emit("newMessage", chat);

      res.json({
        status: httpResponseMessage.chat.createSuccess,
        message: "Message sent successfully",
        data: chat,
      });
    } catch (exception) {
      next(exception);
    }
  };

  editMessage = async (req, res, next) => {
    try {
      const { messageId } = req.params;
      const chat = await chatSvc.editMessage(messageId, req.loggedInUser._id, req.body.message);

      getIO()?.to(conversationRoom(chat.conversation)).emit("messageEdited", chat);

      res.json({
        status: httpResponseMessage.chat.updateSuccess,
        message: "Message updated successfully",
        data: chat,
      });
    } catch (exception) {
      next(exception);
    }
  };

  deleteMessage = async (req, res, next) => {
    try {
      const { messageId } = req.params;
      const chat = await chatSvc.deleteMessage(messageId, req.loggedInUser._id);

      getIO()?.to(conversationRoom(chat.conversation)).emit("messageDeleted", { _id: chat._id, conversation: chat.conversation });

      res.json({
        status: httpResponseMessage.chat.deleteSuccess,
        message: "Message deleted successfully",
        data: chat,
      });
    } catch (exception) {
      next(exception);
    }
  };

  reactToMessage = async (req, res, next) => {
    try {
      const { messageId } = req.params;
      const message = await chatSvc.getMessageById(messageId);
      const conversation = await conversationSvc.getRawConversationById(message.conversation);
      conversationSvc.assertParticipant(conversation, req.loggedInUser._id);

      const chat = await chatSvc.toggleReaction(messageId, req.loggedInUser._id, req.body.emoji);

      getIO()?.to(conversationRoom(chat.conversation)).emit("messageReaction", chat);

      res.json({
        status: httpResponseMessage.chat.reactSuccess,
        message: "Reaction updated successfully",
        data: chat,
      });
    } catch (exception) {
      next(exception);
    }
  };

  markAsRead = async (req, res, next) => {
    try {
      const { conversationId } = req.params;
      const conversation = await conversationSvc.getRawConversationById(conversationId);
      conversationSvc.assertParticipant(conversation, req.loggedInUser._id);

      const result = await chatSvc.markConversationAsRead(conversationId, req.loggedInUser._id);

      getIO()?.to(conversationRoom(conversationId)).emit("messagesRead", result);

      res.json({
        status: httpResponseMessage.chat.readSuccess,
        message: "Conversation marked as read",
        data: result,
      });
    } catch (exception) {
      next(exception);
    }
  };
}

export const chatCtrl = new ChatController();
