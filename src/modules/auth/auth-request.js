import Joi from "joi";

export const userRegistrationDTO = Joi.object({
  fullName: Joi.string()
    .regex(/^([A-Za-z]+(?:\s[A-Za-z]+){1,2})$/)
    .required()
    .messages({
      "string.empty": "Full name is required.",
      "string.pattern.base": "Full name must include first and last name (optionally middle name).",
    }),
  email: Joi.string().email().required().messages({
    "string.empty": "Email is required.",
  }),
  password: Joi.string().required().messages({
    "string.empty": "Password is required.",
    "string.pattern.base": "Password must be 8-25 chars with at least one uppercase, lowercase, number, and special character.",
  }),
  confirmPassword: Joi.string().equal(Joi.ref("password")).required().messages({
    "any.only": "Passwords do not match.",
    "string.empty": "Confirm password is required.",
  }),
  role: Joi.string().valid("customer", "seller").messages({
    "any.only": "Role must be customer or seller.",
  }),
  gender: Joi.string().valid("male", "female", "other").required().messages({
    "string.empty": "Gender is required.",
    "any.only": "Gender must be male, female, or other.",
  }),
  address: Joi.string().allow(null, "").optional(),
});

export const activationDTO = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(4).required().messages({ "string.length": "OTP must be 4 characters." }),
});

export const resendOtpDTO = Joi.object({
  email: Joi.string().email().required(),
});

export const loginDTO = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const forgotPasswordDTO = Joi.object({
  email: Joi.string().email().required(),
});

export const resetPasswordDTO = Joi.object({
  token: Joi.string().required(),
  email: Joi.string().email().required(),
  newPassword: Joi.string().required().messages({
    "string.empty": "Password is required.",
    "string.pattern.base": "Password must be 8-25 chars with at least one uppercase, lowercase, number, and special character.",
  }),
  confirmPassword: Joi.string().equal(Joi.ref("newPassword")).required().messages({
    "any.only": "Passwords do not match.",
  }),
});

export const userUpdateDTO = Joi.object({
  fullName: Joi.string()
    .regex(/^([A-Za-z]+(?:\s[A-Za-z]+){1,2})$/)
    .optional()
    .messages({ "string.pattern.base": "Full name must include first and last name." }),
  password: Joi.string().messages({
    "string.empty": "Password is required.",
    "string.pattern.base": "Password must be 8-25 chars with at least one uppercase, lowercase, number, and special character.",
  }),
  confirmPassword: Joi.string().valid(Joi.ref("password")).when("password", { is: Joi.exist(), then: Joi.required() }).messages({ "any.only": "Passwords do not match." }),
});
