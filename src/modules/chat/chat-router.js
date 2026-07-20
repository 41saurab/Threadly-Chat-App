import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { chatCtrl } from "./chat-controller.js";
import { bodyValidator } from "../../middlewares/request-validator-middleware.js";
import { chatCreateDTO, chatEditDTO, chatReactDTO } from "./chat-request.js";

const chatRouter = express.Router();

chatRouter.use(checkLogin);

// Messages within a conversation (1:1 or group)
chatRouter.get("/:conversationId", chatCtrl.listMessages);
chatRouter.post("/:conversationId", bodyValidator(chatCreateDTO), chatCtrl.createMessage);
chatRouter.post("/:conversationId/read", chatCtrl.markAsRead);

// Single message operations
chatRouter.patch("/message/:messageId", bodyValidator(chatEditDTO), chatCtrl.editMessage);
chatRouter.delete("/message/:messageId", chatCtrl.deleteMessage);
chatRouter.post("/message/:messageId/react", bodyValidator(chatReactDTO), chatCtrl.reactToMessage);

export default chatRouter;
