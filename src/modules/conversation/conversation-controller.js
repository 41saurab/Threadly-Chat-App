import httpResponseMessage from "../../constants/http-response-message.js";
import { conversationSvc } from "./conversation-service.js";

class ConversationController {
  startOneToOne = async (req, res, next) => {
    try {
      const conversation = await conversationSvc.findOrCreateOneToOne(req.loggedInUser._id, req.body.receiverId);

      res.json({
        status: httpResponseMessage.conversation.createSuccess,
        message: "Conversation ready",
        data: conversation,
      });
    } catch (exception) {
      next(exception);
    }
  };

  createGroup = async (req, res, next) => {
    try {
      const conversation = await conversationSvc.createGroup(req.body, req.loggedInUser._id);

      res.json({
        status: httpResponseMessage.conversation.createSuccess,
        message: "Group created successfully",
        data: conversation,
      });
    } catch (exception) {
      next(exception);
    }
  };

  listMyConversations = async (req, res, next) => {
    try {
      const conversations = await conversationSvc.listUserConversations(req.loggedInUser._id);

      res.json({
        status: httpResponseMessage.conversation.listSuccess,
        message: "Conversations fetched successfully",
        data: conversations,
      });
    } catch (exception) {
      next(exception);
    }
  };

  getConversationDetail = async (req, res, next) => {
    try {
      const conversation = await conversationSvc.getConversationById(req.params.conversationId);
      conversationSvc.assertParticipant(conversation, req.loggedInUser._id);

      res.json({
        status: httpResponseMessage.conversation.fetchSuccess,
        message: "Conversation fetched successfully",
        data: conversation,
      });
    } catch (exception) {
      next(exception);
    }
  };

  updateGroup = async (req, res, next) => {
    try {
      const conversation = await conversationSvc.updateGroupInfo(req.params.conversationId, req.loggedInUser._id, req.body);

      res.json({
        status: httpResponseMessage.conversation.updateSuccess,
        message: "Group updated successfully",
        data: conversation,
      });
    } catch (exception) {
      next(exception);
    }
  };

  addParticipants = async (req, res, next) => {
    try {
      const conversation = await conversationSvc.addParticipants(req.params.conversationId, req.loggedInUser._id, req.body.participantIds);

      res.json({
        status: httpResponseMessage.conversation.updateSuccess,
        message: "Participants added successfully",
        data: conversation,
      });
    } catch (exception) {
      next(exception);
    }
  };

  removeParticipant = async (req, res, next) => {
    try {
      const conversation = await conversationSvc.removeParticipant(req.params.conversationId, req.loggedInUser._id, req.params.participantId);

      res.json({
        status: httpResponseMessage.conversation.updateSuccess,
        message: "Participant removed successfully",
        data: conversation,
      });
    } catch (exception) {
      next(exception);
    }
  };

  leaveGroup = async (req, res, next) => {
    try {
      await conversationSvc.leaveGroup(req.params.conversationId, req.loggedInUser._id);

      res.json({
        status: httpResponseMessage.conversation.leaveSuccess,
        message: "You have left the group",
        data: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
}

export const conversationCtrl = new ConversationController();
