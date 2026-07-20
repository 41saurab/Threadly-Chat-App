import Joi from "joi";

export const oneToOneConversationDTO = Joi.object({
  receiverId: Joi.string().required().messages({
    "string.empty": "Receiver id is required.",
  }),
});

export const groupConversationDTO = Joi.object({
  groupName: Joi.string().trim().min(2).max(50).required().messages({
    "string.empty": "Group name is required.",
  }),
  participantIds: Joi.array().items(Joi.string()).min(1).required().messages({
    "array.min": "A group needs at least 2 participants besides you.",
    "array.base": "participantIds must be an array of user ids.",
  }),
});

export const updateGroupDTO = Joi.object({
  groupName: Joi.string().trim().min(2).max(50).optional(),
}).min(1);

export const addParticipantsDTO = Joi.object({
  participantIds: Joi.array().items(Joi.string()).min(1).required().messages({
    "array.min": "Provide at least one participant id to add.",
  }),
});
