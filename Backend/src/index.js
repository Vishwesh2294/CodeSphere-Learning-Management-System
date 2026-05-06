const express = require('express');
const app = express();   //creating a server
require('dotenv').config();
const main = require("./config/db");
const cookieParser = require('cookie-parser');
const authRouter = require("./routes/userAuth");
const redisClient = require('./config/redis');
const problemRouter = require('./routes/problemCRUDroutes');
const submitRouter = require('./routes/submitProblem')
const cors = require('cors');
const aiRouter = require("./routes/AiChatting");
const chatRouter = require("./routes/chatRoute");
const sessionRouter = require("./routes/sessionRoute");


app.use(cors({
    origin: 'http://localhost:5173',  // agar yha pe star likh diya to koi bhi host backend ko access kr skta hai 
    credentials: true,
}))

app.use(express.json());     //parser - enables your server to understand and process JSON data sent in HTTP requests.
app.use(cookieParser());

app.use("/user",authRouter);
app.use("/problem",problemRouter);
app.use("/submission",submitRouter);
app.use("/ai",aiRouter);
app.use("/chat", chatRouter);
app.use("/sessions", sessionRouter);



const InitializeConnection = async ()=>{
    try{
        await Promise.all([main(),redisClient.connect()]);    //Promise.all([...]) runs both of these asynchronously at the same time.
        console.log("DB connected");

        app.listen(process.env.PORT,()=>{
        console.log("Listening at port No: "+process.env.PORT);
        })
    }
    catch(err){
        console.log("Error: "+err.message)
    }
}

InitializeConnection();

