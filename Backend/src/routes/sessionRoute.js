const express = require("express");
const userMiddleware = require("../Middleware/userMiddleware");

const {
  createSession,
  endSession,
  getActiveSessions,
  getMyRecentSessions,
  getSessionById,
  joinSession,
} = require("../controllers/sessionController");

const sessionRouter = express.Router();


sessionRouter.post("/", userMiddleware, createSession);

sessionRouter.get("/active", userMiddleware, getActiveSessions);

sessionRouter.get("/my-recent", userMiddleware, getMyRecentSessions);

sessionRouter.get("/:id", userMiddleware, getSessionById);

sessionRouter.post("/:id/join", userMiddleware, joinSession);

sessionRouter.post("/:id/end", userMiddleware, endSession);

module.exports = sessionRouter;
