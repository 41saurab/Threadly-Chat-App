import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { bodyValidator } from "../../middlewares/request-validator-middleware.js";
import { conversationCtrl } from "./conversation-controller.js";
import { oneToOneConversationDTO, groupConversationDTO, updateGroupDTO, addParticipantsDTO } from "./conversation-request.js";

const conversationRouter = express.Router();

conversationRouter.use(checkLogin);

conversationRouter.get("/", conversationCtrl.listMyConversations);
conversationRouter.post("/one-to-one", bodyValidator(oneToOneConversationDTO), conversationCtrl.startOneToOne);
conversationRouter.post("/group", bodyValidator(groupConversationDTO), conversationCtrl.createGroup);
conversationRouter.get("/:conversationId", conversationCtrl.getConversationDetail);
conversationRouter.patch("/:conversationId/group", bodyValidator(updateGroupDTO), conversationCtrl.updateGroup);
conversationRouter.post("/:conversationId/participants", bodyValidator(addParticipantsDTO), conversationCtrl.addParticipants);
conversationRouter.delete("/:conversationId/participants/:participantId", conversationCtrl.removeParticipant);
conversationRouter.post("/:conversationId/leave", conversationCtrl.leaveGroup);

export default conversationRouter;
