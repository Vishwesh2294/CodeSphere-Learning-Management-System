const redisClient = require("../config/redis");
const User = require("../models/user");
const validate = require("../utils/validator");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')
const Submission = require('../models/userSubmittedProblems')
const { upsertStreamUser, deleteStreamUser } = require("../config/stream");



const register = async (req,res)=>{
    try{
        validate(req.body);     //validate the data
        const {firstName, emailId, password} = req.body;      //object destructuring from req.body as it contains the data sent by the client(user) 
        
        req.body.password = await bcrypt.hash(password,10);     //10 is called salt round, each round makes the hash calculation slower and more secure.
        req.body.role = 'user';     //This line guarantees that all users created via registration are given the 'user' role

        const user = await User.create(req.body);

        await upsertStreamUser({
            id: user._id.toString(),   // Stream user ID must be string
            name: user.firstName,      // Display name in Stream
        });

        const reply = {
            firstName:user.firstName,
            emailId:user.emailId,
            _id:user._id,
            role:user.role,
        }

        //once user is registered then we can send tokens 
        const token = jwt.sign({_id:user._id, emailId:user.emailId, role:'user'}, process.env.JWT_KEY, {expiresIn: 60*60})    //payload is the data that we want to store in the token 
        res.cookie('token',token,{maxAge:60*60*1000})   //res.cookie(key,value,expiry)
        res.status(201).json({
            user:reply,
            message:"Login successfully"
        });
    }
    catch(err){
        res.status(400).send("Error: "+err);    // we should send a 400 status (Bad Request) when the client sends invalid data or the request is malformed.
    }
}

const login = async (req,res)=>{
    try{
        const {emailId, password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials")

        if(!password)
            throw new Error("Invalid Credentials")

        //find user by its emailId
        const user = await User.findOne({emailId});
        const match = await bcrypt.compare(password, user.password);   //match password
        if(!match)
            throw new Error("Invalid Credentials");
        
        const reply = {
            firstName:user.firstName,
            emailId:user.emailId,
            _id:user._id,
            role:user.role,
        }

        //once user is logged in then we can send token
        const token = jwt.sign({_id:user._id, emailId:user.emailId, role:user.role}, process.env.JWT_KEY, {expiresIn: 60*60})    //payload is the data that we want to store in the token 
        res.cookie('token',token,{maxAge:60*60*1000});

        res.status(201).json({
            user:reply,
            message:"Login successfully"
        })
    }
    catch(err){
        res.status(401).send("Error: "+err);
    }
    
}

const logout = async (req,res)=>{
    //validate the token (agar token valid hi nhi hai to iska matlab user logout hi hai)
    // valid token ko Redis ke block list me rakh denge 
    //cookies ko clear kr denge 

    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);  //Decodes the token to access its payload (data inside the token, such as user ID and expiration time).
        await redisClient.set(`token:${token}`,'Blocked');  //Block the Token in Redis
        await redisClient.expireAt(`token${token}`,payload.exp);  //Set Expiry for the Blocked Token

        res.cookie("token",null,{expires:new Date(Date.now())});  //Removes the token cookie from the user's browser by setting it to null and expiring it immediately
        
        //If we remove the token cookie (by logging out) and then manually copy and add the old token cookie from a previous login , then ->
        //userMiddleware will check if the token is valid and not expired.
        //Since the token is in Redis as "Blocked", isBlocked will be true. The request will be rejected with an "Invalid Token" error
        
        res.send("Logged out Succesfully")
    }
    catch(err){
        res.status(503).send("Error: "+err.message)
    }
}

const adminRegister = async (req,res)=>{
    try{
        validate(req.body);     
        const {firstName, emailId, password} = req.body;      
        
        req.body.password = await bcrypt.hash(password,10);       
        // req.body.role = 'admin';     

        const user = await User.create(req.body);

        //once admin is registered then we can send tokens 
        const token = jwt.sign({_id:user._id, emailId:user.emailId, role:user.role}, process.env.JWT_KEY, {expiresIn: 60*60})    //payload is the data that we want to store in the token 
        res.cookie('token',token,{maxAge:60*60*1000})   //res.cookie(key,value,expiry)
        res.status(201).send("User registered successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);    // we should send a 400 status (Bad Request) when the client sends invalid data or the request is malformed.
    }
}

const deleteProfile = async (req,res)=>{
    try{
        const userId = req.result._id;

        await User.findByIdAndDelete(userId);

        await deleteStreamUser(userId.toString());

        await Submission.deleteMany({userId});     //This deletes all submissions in the Submission collection that belong to this user.

        res.status(200).send("Deleted Successfully");
    }
    catch(err){
        res.status(500).send("Internal server error");
    }
}

module.exports = {register, login, logout, adminRegister,deleteProfile};