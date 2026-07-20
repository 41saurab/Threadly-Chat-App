import multer from "multer";
import path from "path";
import fs from "fs";
import httpResponseCode from "../constants/http-response-code.js";
import httpResponseMessage from "../constants/http-response-message.js";

// Ensure upload directory exists
const UPLOAD_DIR = "./public/uploads";
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, uniqueName);
  },
});

const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "svg", "bmp", "webp"];
const DOC_EXTENSIONS = ["txt", "pdf", "csv", "xlsx", "xls", "json", "ppt"];

const createFileFilter = (filetype) => (req, file, cb) => {
  const ext = path.extname(file.originalname).replace(".", "").toLowerCase();
  const allowed = filetype === "image" ? IMAGE_EXTENSIONS : DOC_EXTENSIONS;

  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb({
      statusCode: httpResponseCode.BAD_REQUEST,
      status: httpResponseMessage.validationFailed,
      message: `File format not supported. Allowed: ${allowed.join(", ")}`,
    });
  }
};

const uploadFile = (filetype = "image", maxSizeMB = 5) => {
  return multer({
    storage,
    fileFilter: createFileFilter(filetype),
    limits: {
      fileSize: maxSizeMB * 1024 * 1024,
    },
  });
};

export default uploadFile;
