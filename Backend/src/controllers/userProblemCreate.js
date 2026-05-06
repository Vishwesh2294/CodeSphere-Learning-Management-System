const Problem = require("../models/problem");
const User = require("../models/user");
const Submission = require("../models/userSubmittedProblems");
const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");


const createProblem = async (req,res)=>{
    //  console.log("createProblem called");
    const {title,description,difficulty,tags,visibleTestCases, hiddenTestCases,startCode,referenceSolution,problemCreator} = req.body;

    try{

        for(const {language,completeCode} of referenceSolution){
            //Judge0 will need the following necessary four fields ->
            // source code
            // languageId
            // stdin:
            // expectedOutput

            const languageId = getLanguageById(language);
            if (!languageId) {
                console.log("Invalid language detected in referenceSolution:", language);
                throw new Error(`Unsupported language: ${language}`);
            }


            //Now we create a submission batch(block of code) for sending it to judge0
            const submissions = visibleTestCases.map((testcase)=>({
                source_code : completeCode,
                language_id : languageId,
                stdin : testcase.input,
                expected_output :testcase.output
            }))


            // there are two steps for getting the desired result from judge0
            // (1) Create a submission batch (judge0 will give tokens which is used to make get req)
            // (2) get request for getting the submission batch

            //creating function for submitting the batch to judge0
            const submitResult = await submitBatch(submissions);    //we will get token
            // console.log("Submit result from Judge0:", submitResult);

            if (!submitResult || !Array.isArray(submitResult)) {
            return res.status(500).send("Failed to submit code to Judge0");
            }

            //making array of tokens 
            const resultToken = submitResult.map((value)=> value.token);
            const testResult = await submitToken(resultToken);
            // console.log(testResult);

            const statusMessages = {
                4: "Wrong Answer",
                5: "Time Limit Exceeded",
                6: "Compilation Error",
                7: "Runtime Error (SIGSEGV)",
                8: "Runtime Error (SIGXFSZ)",
                9: "Runtime Error (SIGFPE)",
                10: "Runtime Error (SIGABRT)",
                11: "Runtime Error (NZEC)",
                12: "Runtime Error (Other)",
                13: "Internal Error",
                14: "Exec Format Error"
            };
            if (statusMessages[testResult.status_id]) {
                return res.send(statusMessages[testResult.status_id]);
            }
                       
        }

        //Now if there is no error in code and all things are perfect we(admin) can store the problem in database
        
        const userProblemCreate = await Problem.create({
            ...req.body,
            problemCreator: req.result._id   //jab start me admin authentication(adminMiddleware) kiya tha to result ko re  q.result me store karaya tha to wha se admin ki id mil jayegi
        })

        res.status(201).send("Problem saved successfully");

    }
    catch(err){
        console.error(err);
        res.status(400).send("Error: "+err.message);
    }
}

const updateProblem = async (req,res)=>{
    const {id} = req.params;
    const {title,description,difficulty,tags,visibleTestCases, hiddenTestCases,startCode,referenceSolution,problemCreator} = req.body;

    try{

        if(!id){
            return res.status(400).send("Missing id field");
        }

        const DsaProblem = await Problem.findById(id);
        if(!DsaProblem){
            return res.status(404).send("Id is not present in the server");
        }

        for(const {language,completeCode} of referenceSolution){
            //Judge0 will need the following necessary four fields ->
            // source code
            // languageId
            // stdin:
            // expectedOutput

            const languageId = getLanguageById(language);
            if (!languageId) {
                console.log("Invalid language detected in referenceSolution:", language);
                throw new Error(`Unsupported language: ${language}`);
            }


            //Now we create a submission batch(block of code) for sending it to judge0
            const submissions = visibleTestCases.map((testcase)=>({
                source_code : completeCode,
                language_id : languageId,
                stdin : testcase.input,
                expected_output :testcase.output
            }))


            // there are two steps for getting the desired result from judge0
            // (1) Create a submission batch (judge0 will give tokens which is used to make get req)
            // (2) get request for getting the submission batch

            //creating function for submitting the batch to judge0
            const submitResult = await submitBatch(submissions);    //we will get token
            // console.log("Submit result from Judge0:", submitResult);

            if (!submitResult || !Array.isArray(submitResult)) {
            return res.status(500).send("Failed to submit code to Judge0");
            }

            //making array of tokens 
            const resultToken = submitResult.map((value)=> value.token);
            const testResult = await submitToken(resultToken);
            // console.log(testResult);

            const statusMessages = {
                4: "Wrong Answer",
                5: "Time Limit Exceeded",
                6: "Compilation Error",
                7: "Runtime Error (SIGSEGV)",
                8: "Runtime Error (SIGXFSZ)",
                9: "Runtime Error (SIGFPE)",
                10: "Runtime Error (SIGABRT)",
                11: "Runtime Error (NZEC)",
                12: "Runtime Error (Other)",
                13: "Internal Error",
                14: "Exec Format Error"
            };
            if (statusMessages[testResult.status_id]) {
                return res.send(statusMessages[testResult.status_id]);
            }
                       
        }

        //Now if there is no error in code and all things are perfect we(admin) can update the problem in the database 
        
       const newProblem = await Problem.findByIdAndUpdate(id,{...req.body},{runValidators:true, new:true});

       res.status(200).send(newProblem);
    }
    catch(err){
        res.status(500).send("Error: "+err.message);
    }
}

const deleteProblem = async (req,res)=>{
    const {id} = req.params;
    try{
        if(!id){
            res.status(400).send("Missing Id")
        }

        const deletedProblem = await Problem.findByIdAndDelete(id);

        if(!deletedProblem){
            res.status(404).send("Problem is Missing in the database");
        }

        res.status(200).send("Successfully Deleted the Problem ");
    }
    catch(err){
        res.status(500).send("error: "+err.message);
    }
}

const getProblemById = async (req,res)=>{
    const {id} = req.params;
    try{
        if(!id){
            res.status(400).send("Missing Id")
        }

        const getProblem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode referenceSolution',);

        if(!getProblem){
            res.status(404).send("Problem is Missing in the database");
        }

        res.status(200).send(getProblem);
    }
    catch(err){
        res.status(500).send("error: "+err.message);
    }
}

const getAllProblem = async (req,res)=>{

    try{
        const getProblem = await Problem.find({}).select('_id title description tags difficulty');     //The {} is the filter object.The empty object {} means "give me everything, don’t filter anything out."

        if(getProblem.length == 0){    //.length isliye use kiya kyuki getProblem ek array return krke dega
            res.status(404).send("Problem is Missing in the database");
        }

        res.status(200).send(getProblem);
    }
    catch(err){
        res.status(500).send("error: "+err.message);
    }
}

const getAllSolvedProblemByUser = async (req,res)=>{
    try{
        const userId = req.result._id;

        const user = await User.findById(userId).populate({
            path:'problemSolved',
            select:"_id title difficulty tags"
        })

        res.status(200).send(user.problemSolved);
    }
    catch(err){
        res.status(500).send("Internal server error"+err.message);
    }
}

const getParticularProblemAllSubmissions = async (req,res) =>{
    try{
        const userId = req.result._id;
        const problemId = req.params.pid;

        const ans = await Submission.find({userId, problemId});

        if(ans.length == 0){
            res.status(200).send("No submissions present");
        }

        res.status(200).send(ans);
    }
    catch(err){
        res.send(500).send("Internal server error");
    }
}

module.exports = {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,getAllSolvedProblemByUser,getParticularProblemAllSubmissions};



    //----------------  how reference solution actually looks-> --------------------
    // const referenceSolution = [
    //     {
    //         language:"C++",
    //         completeCode:"here complete solution code of C++ is written"
    //     },
    //     {
    //         language:"java",
    //         completeCode:"here complete solution code of java is written"
    //     },
    //     {
    //         language:"js",
    //         completeCode:"here complete solution code of js is written"
    //     },
    // ]


//     how submission batch actually looks like ->
//     [
//        {
//           source_code: "...",
//           languageId: 54,
//           stdin: "1 2",
//           expected_output: "3"
//        },
//       {
//           source_code: "...",
//           languageId: 54,
//           stdin: "2 3",
//           expected_output: "5"
//       }
//    ]