import Joi from "joi";

export const chatCreateDTO = Joi.object({
  message: Joi.string().trim().min(1).required().messages({
    "string.empty": "Message is required.",
  }),
  replyTo: Joi.string().allow(null, "").optional(),
});

export const chatEditDTO = Joi.object({
  message: Joi.string().trim().min(1).required().messages({
    "string.empty": "Message is required.",
  }),
});

export const chatReactDTO = Joi.object({
  emoji: Joi.string().trim().min(1).max(8).required().messages({
    "string.empty": "Emoji is required.",
  }),
});
