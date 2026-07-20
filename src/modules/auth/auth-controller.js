import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import { authSvc } from "./auth-service.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { generateDateTime, generateRandomString } from "../../utilities/helpers.js";

class AuthController {
  register = async (req, res, next) => {
    try {
      const formattedData = await authSvc.transformCreateUser(req);
      const user = await authSvc.registerUser(formattedData);
      await authSvc.sendActivationEmail(user);

      res.json({
        status: httpResponseMessage.auth.registerSuccess,
        message: "Registered successfully, please check your email to activate your account",
        data: user,
      });
    } catch (exception) {
      next(exception);
    }
  };

  updateUserById = async (req, res, next) => {
    try {
      if (req.loggedInUser._id.toString() !== req.params.id && req.loggedInUser.role !== "admin") {
        throw {
          statusCode: httpResponseCode.ACCESS_DENIED,
          message: "You can only update your own profile.",
          status: httpResponseMessage.unauthorized,
        };
      }

      const existingUser = await authSvc.getUserByFilter({ _id: req.params.id });
      const updatedData = await authSvc.transformUpdateUser(req, existingUser);
      const updatedUser = await authSvc.updateUser(updatedData, req.params.id);

      res.json({
        status: httpResponseMessage.user.updateSuccess,
        message: "Profile updated successfully.",
        data: updatedUser,
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  activateUser = async (req, res, next) => {
    try {
      const { email, otp } = req.body;

      const user = await authSvc.getUserByFilter({ email: email });

      if (user.status !== "inactive") {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "Account already activated",
        };
      }

      if (user.activationToken !== otp) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "Incorrect OTP",
        };
      }

      if (!user.expiryTime || new Date() > user.expiryTime) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "OTP expired, please request a new one",
        };
      }

      await authSvc.updateUser(
        {
          status: "active",
          expiryTime: null,
          activationToken: null,
        },
        user._id
      );

      res.json({
        status: httpResponseMessage.success,
        message: "Account activated successfully",
        data: null,
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  resendOTP = async (req, res, next) => {
    try {
      const { email } = req.body;

      const user = await authSvc.getUserByFilter({ email: email });

      if (user.status !== "inactive") {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "Account already activated",
        };
      }

      const newOTP = authSvc.generateActivationOTP();
      await authSvc.updateUser(newOTP, user._id);
      await authSvc.resendActivationEmail({
        email: user.email,
        otp: newOTP.activationToken,
        fullName: user.fullName,
      });

      res.json({
        status: httpResponseMessage.success,
        message: "OTP resent successfully",
        data: null,
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  login = async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await authSvc.getUserByFilter({ email });

      if (!user) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "User not found",
        };
      }

      if (user.status === "inactive") {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "Account not activated",
        };
      }

      const passwordMatch = bcrypt.compareSync(password, user.password);

      if (!passwordMatch) {
        throw {
          statusCode: httpResponseCode.UNAUTHENTICATED,
          status: httpResponseMessage.user.credentialNotMatch,
          message: "Incorrect email or password",
        };
      }

      const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "10h" });

      const refreshToken = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "15d" });

      res.json({
        status: httpResponseMessage.user.loginSuccess,
        message: "Login successful.",
        data: {
          token: token,
          refreshToken: refreshToken,
          user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            gender: user.gender,
            image: user.image,
          },
        },
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  refreshToken = (req, res, next) => {
    try {
      const loggedInUser = req.loggedInUser;

      const payload = {
        sub: loggedInUser._id,
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "10h",
      });

      const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "15d",
      });

      res.json({
        status: httpResponseMessage.success,
        message: "Token refreshed successfully",
        data: {
          token: token,
          refreshToken: refreshToken,
        },
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  forgotPassword = async (req, res, next) => {
    try {
      const { email } = req.body;

      const user = await authSvc.getUserByFilter({ email });

      const token = generateRandomString(32);

      await authSvc.updateUser(
        {
          forgotToken: token,
          expiryTime: generateDateTime(15),
        },
        user._id
      );

      await authSvc.sendForgotPasswordEmail({
        email: user.email,
        fullName: user.fullName,
        token: token,
      });

      res.json({
        message: "Password reset email sent",
      });
    } catch (exception) {
      next(exception);
    }
  };

  resetPassword = async (req, res, next) => {
    try {
      const { email, token, newPassword } = req.body;
      const user = await authSvc.getUserByFilter({ email, forgotToken: token });

      if (!user.expiryTime || new Date() > user.expiryTime) {
        throw {
          statusCode: httpResponseCode.BAD_REQUEST,
          status: httpResponseMessage.validationFailed,
          message: "Reset link has expired.",
        };
      }

      const hashedPassword = bcrypt.hashSync(newPassword, 10);
      await authSvc.updateUser({ password: hashedPassword, forgotToken: null, expiryTime: null }, user._id);

      res.json({
        status: httpResponseMessage.auth.passwordResetSuccess,
        message: "Password reset successfully. Please login.",
        data: null,
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  getLoggedInUser = (req, res, next) => {
    try {
      res.json({
        status: httpResponseMessage.user.fetchSuccess,
        message: "Your profile fetched successfully",
        data: req.loggedInUser,
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  getUserList = async (req, res, next) => {
    try {
      let filter = { _id: { $ne: req.loggedInUser._id } };
      if (filter) {
        filter.status = "active";
      }

      const users = await authSvc.getListOfUsers(filter);
      res.json({
        status: httpResponseMessage.user.listSuccess,
        message: "User list fetched successfully",
        data: users,
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  getUserById = async (req, res, next) => {
    try {
      const { userId } = req.params;
      const user = await authSvc.getUserByFilter({ _id: userId });

      res.json({
        status: httpResponseMessage.user.fetchSuccess,
        message: "User fetched successfully",
        data: user,
        options: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
}

export const authCtrl = new AuthController();
