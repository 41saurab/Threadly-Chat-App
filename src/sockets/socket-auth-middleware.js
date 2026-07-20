import jwt from "jsonwebtoken";
import { userModel } from "../modules/user/user-model.js";

// The old implementation let ANY connected client emit "newMessage" and
// broadcast it to every other connected client, with no idea who the
// sender even was. This middleware runs once per handshake and rejects
// the connection outright if the token is missing/invalid/expired, the
// same way checkLogin does for REST requests.
export const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(" ")[1];

    if (!token) {
      return next(new Error("AUTH_REQUIRED: no token provided"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decoded.sub).select("-password -activationToken -forgotToken");

    if (!user) {
      return next(new Error("AUTH_REQUIRED: user not found"));
    }

    if (user.status !== "active") {
      return next(new Error("AUTH_REQUIRED: account not activated"));
    }

    socket.user = user;
    next();
  } catch (exception) {
    next(new Error("AUTH_REQUIRED: invalid or expired token"));
  }
};
