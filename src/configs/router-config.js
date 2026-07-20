import express from "express";
import authRouter from "../modules/auth/auth-router.js";
import chatRouter from "../modules/chat/chat-router.js";
import conversationRouter from "../modules/conversation/conversation-router.js";

const router = express.Router();

router.use("/auth", authRouter);
router.use("/conversation", conversationRouter);
router.use("/chat", chatRouter);

export default router;
