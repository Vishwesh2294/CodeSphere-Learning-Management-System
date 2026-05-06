const express = require('express');
const authRouter = express.Router();
const {register, login, logout, adminRegister , deleteProfile } = require("../controllers/userAuthenticate");
const userMiddleware = require('../Middleware/userMiddleware');
const adminMiddleware = require('../Middleware/adminMiddleware');


// Register
// Login
// Logout
// getProfile
authRouter.post("/register",register);
authRouter.post("/admin/register",adminMiddleware,adminRegister);   //admin ko register krane se pahle hme ye dekhna padega ki hmare paas admin ki powers hai ya nhi, islie admin middleware use kr rhe
authRouter.post("/login",login);
authRouter.post("/logout",userMiddleware,logout);  //userMiddleware runs before the logout handler.It typically checks if the user is authenticated (e.g., verifies the JWT token).
authRouter.delete("/profile",userMiddleware,deleteProfile);
authRouter.get("/check",userMiddleware,(req,res)=>{
    const reply = {
        fistName: req.result.firstName,
        emailId: req.result.emailId,
        _id: req.result._id,
    }

    res.status(200).json({
        user: reply,
        message: "Valid user",
    })
})
// authRouter.post("/getProfile", getProfile)


module.exports = authRouter;

