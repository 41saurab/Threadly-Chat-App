import express from "express";
import uploadFile from "../../middlewares/file-upload-middleware.js";
import { bodyValidator } from "../../middlewares/request-validator-middleware.js";
import { activationDTO, userRegistrationDTO, resendOtpDTO, loginDTO, forgotPasswordDTO, resetPasswordDTO, userUpdateDTO } from "./auth-request.js";
import { authCtrl } from "./auth-controller.js";
import { checkLogin, refreshToken } from "../../middlewares/auth-middleware.js";

const authRouter = express.Router();

authRouter.post("/register", uploadFile("image").single("image"), bodyValidator(userRegistrationDTO), authCtrl.register);

authRouter.post("/activate-user", bodyValidator(activationDTO), authCtrl.activateUser);

authRouter.post("/resend-otp", bodyValidator(resendOtpDTO), authCtrl.resendOTP);

authRouter.post("/login", bodyValidator(loginDTO), authCtrl.login);

authRouter.get("/refresh-token", refreshToken, authCtrl.refreshToken);

authRouter.post("/forgot-password", bodyValidator(forgotPasswordDTO), authCtrl.forgotPassword);

authRouter.post("/reset-password", bodyValidator(resetPasswordDTO), authCtrl.resetPassword);

authRouter.get("/me", checkLogin, authCtrl.getLoggedInUser);

authRouter.get("/user-list", checkLogin, authCtrl.getUserList);

authRouter.get("/:userId", checkLogin, authCtrl.getUserById);

authRouter.put("/update-user/:id", checkLogin, uploadFile("image").single("image"), bodyValidator(userUpdateDTO), authCtrl.updateUserById);

export default authRouter;
