import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    isGroup: {
      type: Boolean,
      default: false,
    },
    participants: [
      {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    groupName: {
      type: String,
      trim: true,
      default: null,
    },
    groupImage: {
      type: String,
      default: null,
    },
    admins: [
      {
        type: mongoose.Types.ObjectId,
        ref: "User",
      },
    ],
    createdBy: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    lastMessage: {
      type: mongoose.Types.ObjectId,
      ref: "Chat",
      default: null,
    },
  },
  {
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

// Speeds up "find all conversations for this user" queries
conversationSchema.index({ participants: 1, updatedAt: -1 });

export const conversationModel = mongoose.model("Conversation", conversationSchema);
