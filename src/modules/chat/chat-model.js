import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    sender: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    replyTo: {
      type: mongoose.Types.ObjectId,
      ref: "Chat",
      default: null,
    },
    reactions: [
      {
        user: { type: mongoose.Types.ObjectId, ref: "User" },
        emoji: { type: String, required: true },
      },
    ],
    readBy: [
      {
        user: { type: mongoose.Types.ObjectId, ref: "User" },
        readAt: { type: Date, default: Date.now },
      },
    ],
    isEdited: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

// Fetching a conversation's history sorted newest-first is the hottest query path.
chatSchema.index({ conversation: 1, createdAt: -1 });

export const chatModel = mongoose.model("Chat", chatSchema);
