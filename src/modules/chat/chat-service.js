import { chatModel } from "./chat-model.js";
import { conversationSvc } from "../conversation/conversation-service.js";
import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";

const SENDER_FIELDS = ["_id", "fullName", "email", "gender", "image"];

class ChatService {
  listMessagesByConversation = async (conversationId, { page = 1, limit = 30 } = {}) => {
    try {
      const skip = (Number(page) - 1) * Number(limit);

      const [messages, total] = await Promise.all([
        chatModel
          .find({ conversation: conversationId })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(Number(limit))
          .populate("sender", SENDER_FIELDS)
          .populate({ path: "replyTo", populate: { path: "sender", select: SENDER_FIELDS } })
          .populate("reactions.user", SENDER_FIELDS),
        chatModel.countDocuments({ conversation: conversationId }),
      ]);

      return {
        messages: messages.reverse(), // oldest -> newest for easy rendering
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      };
    } catch (exception) {
      throw exception;
    }
  };

  getMessageById = async (messageId) => {
    try {
      const message = await chatModel.findById(messageId);
      if (!message) {
        throw {
          statusCode: httpResponseCode.NOT_FOUND,
          status: httpResponseMessage.notFound,
          message: "Message not found",
        };
      }
      return message;
    } catch (exception) {
      throw exception;
    }
  };

  createMessage = async ({ conversationId, senderId, message, replyTo }) => {
    try {
      const conversation = await conversationSvc.getRawConversationById(conversationId);
      conversationSvc.assertParticipant(conversation, senderId);

      const chat = await chatModel.create({
        conversation: conversationId,
        sender: senderId,
        message,
        replyTo: replyTo || null,
      });

      await conversationSvc.touchLastMessage(conversationId, chat._id);

      return await chatModel.findById(chat._id).populate("sender", SENDER_FIELDS).populate({ path: "replyTo", populate: { path: "sender", select: SENDER_FIELDS } });
    } catch (exception) {
      throw exception;
    }
  };

  editMessage = async (messageId, requesterId, newMessage) => {
    try {
      const chat = await this.getMessageById(messageId);

      if (chat.isDeleted) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "Cannot edit a deleted message.",
        };
      }

      if (chat.sender.toString() !== requesterId.toString()) {
        throw {
          statusCode: httpResponseCode.UNAUTHORIZED,
          status: httpResponseMessage.unauthorized,
          message: "You can only edit your own messages.",
        };
      }

      chat.message = newMessage;
      chat.isEdited = true;
      await chat.save();

      return await chatModel.findById(chat._id).populate("sender", SENDER_FIELDS);
    } catch (exception) {
      throw exception;
    }
  };

  deleteMessage = async (messageId, requesterId) => {
    try {
      const chat = await this.getMessageById(messageId);

      if (chat.sender.toString() !== requesterId.toString()) {
        throw {
          statusCode: httpResponseCode.UNAUTHORIZED,
          status: httpResponseMessage.unauthorized,
          message: "You can only delete your own messages.",
        };
      }

      chat.isDeleted = true;
      chat.deletedAt = new Date();
      await chat.save();

      return chat;
    } catch (exception) {
      throw exception;
    }
  };

  // Toggles a reaction: adding it if the user hasn't reacted with that emoji yet, removing it if they have.
  toggleReaction = async (messageId, userId, emoji) => {
    try {
      const chat = await this.getMessageById(messageId);

      const existingIndex = chat.reactions.findIndex((r) => r.user.toString() === userId.toString() && r.emoji === emoji);

      if (existingIndex > -1) {
        chat.reactions.splice(existingIndex, 1);
      } else {
        chat.reactions.push({ user: userId, emoji });
      }

      await chat.save();
      return await chatModel.findById(chat._id).populate("reactions.user", SENDER_FIELDS);
    } catch (exception) {
      throw exception;
    }
  };

  // Marks every unread message in a conversation (not sent by this user) as read by this user.
  markConversationAsRead = async (conversationId, userId) => {
    try {
      await chatModel.updateMany(
        {
          conversation: conversationId,
          sender: { $ne: userId },
          "readBy.user": { $ne: userId },
        },
        {
          $push: { readBy: { user: userId, readAt: new Date() } },
        }
      );

      return { conversationId, userId, readAt: new Date() };
    } catch (exception) {
      throw exception;
    }
  };
}

export const chatSvc = new ChatService();
