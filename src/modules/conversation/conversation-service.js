import { conversationModel } from "./conversation-model.js";
import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";

const PARTICIPANT_FIELDS = ["_id", "fullName", "email", "gender", "image", "isOnline", "lastSeen"];

class ConversationService {
  // Finds an existing 1:1 conversation between two users, or creates one.
  // Prevents duplicate DM threads from piling up every time two users chat.
  findOrCreateOneToOne = async (userId, otherUserId) => {
    try {
      if (userId.toString() === otherUserId.toString()) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "You cannot start a conversation with yourself.",
        };
      }

      let conversation = await conversationModel
        .findOne({
          isGroup: false,
          participants: { $all: [userId, otherUserId], $size: 2 },
        })
        .populate("participants", PARTICIPANT_FIELDS)
        .populate("lastMessage");

      if (conversation) return conversation;

      conversation = await conversationModel.create({
        isGroup: false,
        participants: [userId, otherUserId],
        createdBy: userId,
      });

      return await conversationModel.findById(conversation._id).populate("participants", PARTICIPANT_FIELDS);
    } catch (exception) {
      throw exception;
    }
  };

  createGroup = async ({ groupName, participantIds, groupImage }, creatorId) => {
    try {
      const uniqueParticipants = Array.from(new Set([creatorId.toString(), ...participantIds.map((id) => id.toString())]));

      if (uniqueParticipants.length < 3) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "A group requires at least 3 members in total (including you).",
        };
      }

      const conversation = await conversationModel.create({
        isGroup: true,
        groupName,
        groupImage: groupImage || null,
        participants: uniqueParticipants,
        admins: [creatorId],
        createdBy: creatorId,
      });

      return await conversationModel.findById(conversation._id).populate("participants", PARTICIPANT_FIELDS).populate("admins", PARTICIPANT_FIELDS);
    } catch (exception) {
      throw exception;
    }
  };

  listUserConversations = async (userId) => {
    try {
      return await conversationModel
        .find({ participants: userId })
        .populate("participants", PARTICIPANT_FIELDS)
        .populate("admins", PARTICIPANT_FIELDS)
        .populate({
          path: "lastMessage",
          populate: { path: "sender", select: PARTICIPANT_FIELDS },
        })
        .sort({ updatedAt: -1 });
    } catch (exception) {
      throw exception;
    }
  };

  getConversationById = async (conversationId) => {
    try {
      const conversation = await conversationModel.findById(conversationId).populate("participants", PARTICIPANT_FIELDS).populate("admins", PARTICIPANT_FIELDS).populate("lastMessage");

      if (!conversation) {
        throw {
          statusCode: httpResponseCode.NOT_FOUND,
          status: httpResponseMessage.notFound,
          message: "Conversation not found",
        };
      }

      return conversation;
    } catch (exception) {
      throw exception;
    }
  };

  // Raw (unpopulated) fetch — used internally by socket handlers for fast membership checks.
  getRawConversationById = async (conversationId) => {
    try {
      const conversation = await conversationModel.findById(conversationId);
      if (!conversation) {
        throw {
          statusCode: httpResponseCode.NOT_FOUND,
          status: httpResponseMessage.notFound,
          message: "Conversation not found",
        };
      }
      return conversation;
    } catch (exception) {
      throw exception;
    }
  };

  assertParticipant = (conversation, userId) => {
    const isParticipant = conversation.participants.some((p) => (p._id || p).toString() === userId.toString());
    if (!isParticipant) {
      throw {
        statusCode: httpResponseCode.UNAUTHORIZED,
        status: httpResponseMessage.unauthorized,
        message: "You are not a participant of this conversation.",
      };
    }
  };

  assertAdmin = (conversation, userId) => {
    const isAdmin = (conversation.admins || []).some((a) => (a._id || a).toString() === userId.toString());
    if (!isAdmin) {
      throw {
        statusCode: httpResponseCode.UNAUTHORIZED,
        status: httpResponseMessage.unauthorized,
        message: "Only group admins can perform this action.",
      };
    }
  };

  updateGroupInfo = async (conversationId, requesterId, updateData) => {
    try {
      const conversation = await this.getRawConversationById(conversationId);

      if (!conversation.isGroup) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "This is not a group conversation.",
        };
      }

      this.assertAdmin(conversation, requesterId);

      Object.assign(conversation, updateData);
      await conversation.save();

      return await this.getConversationById(conversationId);
    } catch (exception) {
      throw exception;
    }
  };

  addParticipants = async (conversationId, requesterId, participantIds) => {
    try {
      const conversation = await this.getRawConversationById(conversationId);

      if (!conversation.isGroup) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "You can only add participants to a group conversation.",
        };
      }

      this.assertAdmin(conversation, requesterId);

      const existing = new Set(conversation.participants.map((p) => p.toString()));
      participantIds.forEach((id) => existing.add(id.toString()));
      conversation.participants = Array.from(existing);

      await conversation.save();
      return await this.getConversationById(conversationId);
    } catch (exception) {
      throw exception;
    }
  };

  removeParticipant = async (conversationId, requesterId, participantId) => {
    try {
      const conversation = await this.getRawConversationById(conversationId);

      if (!conversation.isGroup) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "You can only remove participants from a group conversation.",
        };
      }

      this.assertAdmin(conversation, requesterId);

      conversation.participants = conversation.participants.filter((p) => p.toString() !== participantId.toString());
      conversation.admins = conversation.admins.filter((a) => a.toString() !== participantId.toString());

      await conversation.save();
      return await this.getConversationById(conversationId);
    } catch (exception) {
      throw exception;
    }
  };

  leaveGroup = async (conversationId, userId) => {
    try {
      const conversation = await this.getRawConversationById(conversationId);

      if (!conversation.isGroup) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "You can only leave a group conversation.",
        };
      }

      this.assertParticipant(conversation, userId);

      conversation.participants = conversation.participants.filter((p) => p.toString() !== userId.toString());
      conversation.admins = conversation.admins.filter((a) => a.toString() !== userId.toString());

      // If the last admin leaves but people remain, promote the earliest remaining participant.
      if (conversation.admins.length === 0 && conversation.participants.length > 0) {
        conversation.admins = [conversation.participants[0]];
      }

      await conversation.save();
      return conversation;
    } catch (exception) {
      throw exception;
    }
  };

  touchLastMessage = async (conversationId, messageId) => {
    try {
      await conversationModel.findByIdAndUpdate(conversationId, { lastMessage: messageId });
    } catch (exception) {
      throw exception;
    }
  };
}

export const conversationSvc = new ConversationService();
