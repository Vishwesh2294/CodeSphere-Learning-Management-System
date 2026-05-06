const express = require('express');
const problemRouter = express.Router();
const adminMiddleware = require("../Middleware/adminMiddleware");
const userMiddleware = require('../Middleware/userMiddleware');
const {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,getAllSolvedProblemByUser,getParticularProblemAllSubmissions} = require('../controllers/userProblemCreate');


//create problem
//update problem
//delete problem
//fetch(get) problem 

problemRouter.post("/create",adminMiddleware,createProblem);      //requires admin access
problemRouter.put("/update/:id",adminMiddleware,updateProblem);     //requires admin access
problemRouter.delete("/delete/:id",adminMiddleware,deleteProblem);    //requires admin access

problemRouter.get("/problemById/:id",userMiddleware,getProblemById);
problemRouter.get("/getAllProblem",userMiddleware,getAllProblem);
problemRouter.get("/AllProblemSolvedByUser",userMiddleware,getAllSolvedProblemByUser);
problemRouter.get("/particularProblemAllSubmissions/:pid",userMiddleware,getParticularProblemAllSubmissions)


module.exports = problemRouter;