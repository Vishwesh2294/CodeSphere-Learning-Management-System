const express = require('express');
const aiRouter = express.Router();
const userMiddleware = require('../Middleware/userMiddleware');
const solveDoubts = require('../controllers/solveDoubts');

aiRouter.post('/chat',userMiddleware, solveDoubts);

module.exports = aiRouter;