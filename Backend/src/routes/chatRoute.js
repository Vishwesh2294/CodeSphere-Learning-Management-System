const express = require("express");
const userMiddleware = require("../Middleware/userMiddleware");

const { getStreamToken } = require("../controllers/chatController");

const chatRouter = express.Router();


chatRouter.get("/token", userMiddleware, getStreamToken);

module.exports = chatRouter;
