const jwt = require('jsonwebtoken');
const User = require('../models/user');
const redisClient = require('../config/redis');

const adminMiddleware = async (req,res,next)=>{
    try{
        const {token} = req.cookies;
        if(!token)
            throw new Error("Token is not present");

        const payload = await jwt.verify(token,process.env.JWT_KEY);   //It verifies (checks) that the JWT token is valid and was signed using your secret key

        const {_id} = payload;
        if(!_id)      //if id is not present
            throw new Error("Id is missing(Invalid Token)")

        // Even if the token is valid and contains an _id, the user might have been deleted or deactivated from your database after the token was issued.
        //By querying the database with User.findById(_id), we make sure the user still exists and is valid.
        
        const result = await User.findById(_id); 

        if(payload.role != 'admin')
            throw new Error("Invalid Token")

        if(!result)
            throw new Error("User does not exist")   // when admin try to login

        //check the token is present in the block list of Redis or not 
        const isBlocked = await redisClient.exists(`token:${token}`)
        if(isBlocked)
            throw new Error("Invalid Token")

        req.result = result;

        next();

    }
    catch(err){
        res.status(401).send("Error: "+err.message)
    }
}

module.exports = adminMiddleware;