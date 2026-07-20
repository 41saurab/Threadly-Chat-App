const httpResponseMessage = {
  // Generic
  success: "SUCCESS",
  notFound: "NOT_FOUND",
  unauthenticated: "UNAUTHENTICATED",
  unauthorized: "ACCESS_DENIED",
  badRequest: "BAD_REQUEST",
  conflict: "CONFLICT",
  validationFailed: "VALIDATION_FAILED",
  tooManyRequests: "TOO_MANY_REQUESTS",
  internalServerError: "INTERNAL_SERVER_ERROR",
  serviceUnavailable: "SERVICE_UNAVAILABLE",

  // Token
  token: {
    expired: "TOKEN_EXPIRED",
    invalid: "TOKEN_INVALID",
    missing: "TOKEN_MISSING",
    refreshSuccess: "TOKEN_REFRESH_SUCCESS",
  },

  // Auth
  auth: {
    loginSuccess: "LOGIN_SUCCESS",
    logoutSuccess: "LOGOUT_SUCCESS",
    registerSuccess: "REGISTER_SUCCESS",
    passwordChangeSuccess: "PASSWORD_CHANGE_SUCCESS",
    passwordResetLinkSent: "PASSWORD_RESET_LINK_SENT",
    passwordResetSuccess: "PASSWORD_RESET_SUCCESS",
  },

  // User
  user: {
    notFound: "USER_NOT_FOUND",
    notActivated: "USER_NOT_ACTIVATED",
    credentialNotMatch: "CREDENTIAL_NOT_MATCH",
    createSuccess: "USER_CREATE_SUCCESS",
    updateSuccess: "USER_UPDATE_SUCCESS",
    deleteSuccess: "USER_DELETE_SUCCESS",
    fetchSuccess: "USER_FETCH_SUCCESS",
    listSuccess: "USER_LIST_SUCCESS",
  },

  // User profile
  userProfile: {
    fetchSuccess: "USER_PROFILE_FETCH_SUCCESS",
    updateSuccess: "USER_PROFILE_UPDATE_SUCCESS",
    deleteSuccess: "USER_PROFILE_DELETE_SUCCESS",
  },

  // File upload
  upload: {
    success: "UPLOAD_SUCCESS",
    failed: "UPLOAD_FAILED",
    invalidType: "UPLOAD_INVALID_FILE_TYPE",
    tooLarge: "UPLOAD_FILE_TOO_LARGE",
  },

  // Conversation
  conversation: {
    createSuccess: "CONVERSATION_CREATE_SUCCESS",
    fetchSuccess: "CONVERSATION_FETCH_SUCCESS",
    listSuccess: "CONVERSATION_LIST_SUCCESS",
    updateSuccess: "CONVERSATION_UPDATE_SUCCESS",
    leaveSuccess: "CONVERSATION_LEAVE_SUCCESS",
  },

  // Chat message
  chat: {
    createSuccess: "MESSAGE_CREATE_SUCCESS",
    listSuccess: "MESSAGE_LIST_SUCCESS",
    updateSuccess: "MESSAGE_UPDATE_SUCCESS",
    deleteSuccess: "MESSAGE_DELETE_SUCCESS",
    reactSuccess: "MESSAGE_REACT_SUCCESS",
    readSuccess: "MESSAGE_READ_SUCCESS",
  },
};

export default httpResponseMessage;
