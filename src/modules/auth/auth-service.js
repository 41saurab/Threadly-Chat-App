import bcrypt from "bcryptjs";
import { userModel } from "../user/user-model.js";
import { generateDateTime, generateRandomString } from "../../utilities/helpers.js";
import { mailSvc } from "../../services/mail-service.js";
import { activationEmailTemplate, forgotPasswordEmailTemplate } from "../../utilities/email-templates.js";
import FileUploadService from "../../services/cloudinary-service.js";
import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";

class AuthService {
  generateActivationOTP = () => ({
    activationToken: generateRandomString(4).toUpperCase(),
    expiryTime: generateDateTime(5),
  });

  transformCreateUser = async (req) => {
    try {
      const data = req.body;
      const file = req.file;
      const uploadedFile = file ? await FileUploadService.uploadFile(file.path, "/users") : null;

      return {
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        gender: data.gender,
        image: uploadedFile,
        password: bcrypt.hashSync(data.password, 10),
        activationToken: generateRandomString(4).toUpperCase(),
        expiryTime: generateDateTime(5),
      };
    } catch (exception) {
      throw exception;
    }
  };

  transformUpdateUser = async (req, oldValue) => {
    const data = req.body;
    const file = req.file;
    const uploadedFile = file ? await FileUploadService.uploadFile(file.path, "/users") : null;

    return {
      fullName: data.fullName || oldValue.fullName,
      password: data.password ? bcrypt.hashSync(data.password, 10) : oldValue.password,
      image: uploadedFile || oldValue.image,
    };
  };

  registerUser = async (data) => {
    try {
      const registerUser = new userModel(data);
      return await registerUser.save();
    } catch (exception) {
      throw exception;
    }
  };

  sendActivationEmail = async (user) => {
    try {
      const html = activationEmailTemplate({
        fullName: user.fullName,
        otp: user.activationToken,
        type: "register",
      });
      await mailSvc.sendEmail(user.email, "Activate Your Account", html);
    } catch (exception) {
      throw exception;
    }
  };

  resendActivationEmail = async ({ email, otp, fullName }) => {
    try {
      const html = activationEmailTemplate({
        fullName,
        otp,
        type: "resend",
      });
      await mailSvc.sendEmail(email, "Activate Your Account", html);
    } catch (exception) {
      throw exception;
    }
  };

  getUserByFilter = async (filter) => {
    try {
      const user = await userModel.findOne(filter);

      if (!user) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.notFound,
          message: "User not found",
        };
      }

      return user;
    } catch (exception) {
      throw exception;
    }
  };

  updateUser = async (updatedData, userId) => {
    try {
      const updatedUser = await userModel.findByIdAndUpdate(userId, updatedData, { returnDocument: "after" });

      if (!updatedUser) {
        throw {
          statusCode: httpResponseCode.NOT_FOUND,
          status: httpResponseMessage.notFound,
          message: "User not found",
        };
      }

      return updatedUser;
    } catch (exception) {
      throw exception;
    }
  };

  sendForgotPasswordEmail = async ({ email, fullName, token }) => {
    try {
      const html = forgotPasswordEmailTemplate({
        email,
        fullName,
        token,
      });
      await mailSvc.sendEmail(email, "Password Reset Request", html);
    } catch (exception) {
      throw exception;
    }
  };

  getListOfUsers = async (filter) => {
    try {
      const userList = await userModel.find(filter).sort({ fullName: "asc" });
      return userList;
    } catch (exception) {
      throw exception;
    }
  };
}

export const authSvc = new AuthService();
