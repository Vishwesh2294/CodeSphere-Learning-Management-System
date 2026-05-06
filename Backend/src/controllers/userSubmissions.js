const Problem = require('../models/problem');
const Submission = require('../models/userSubmittedProblems');
const {getLanguageById,submitBatch,submitToken} = require('../utils/problemUtility');


const submitCode = async (req,res)=>{
    try{
        const userId = req.result._id;      // jab userMiddleware se authenticate kiya tha to req.result me result ko daal diya tha 
        const problemId = req.params.id;

        const {code,language} = req.body;
        if(!userId || !problemId || !code || !language){
            return res.status(400).send("some field missing");
        }

        //Fetch the problem from the database so that we can get the testcases to run the code submitted by the user 
        const problem = await Problem.findById(problemId);
        if (!problem) {
            return res.status(404).send("Problem not found");
        }

        const submittedResult = await Submission.create({     // This creates a new document in the submissions collection (using my Mongoose model).
            userId,
            problemId,
            code,
            language,
            testCasesPassed:0,
            status:'pending',
            testCasesTotal: problem.hiddenTestCases.length
        })

        //submit code to judge0
        const languageId = getLanguageById(language);
        
        const submissions = problem.hiddenTestCases.map((testcase)=>({     //making batch for submission
            source_code : code,
            language_id : languageId,
            stdin : testcase.input,
            expected_output :testcase.output
        }))

        const submitResult = await submitBatch(submissions);
        if (!submitResult || !Array.isArray(submitResult)) {
            return res.status(500).send("Failed to submit code to Judge0");
        }

        //making array of tokens 
        const resultToken = submitResult.map((value)=> value.token);
        const testResult = await submitToken(resultToken);

        //Now we have to update the submitted result
        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = 'accepted';
        let errorMessage = null;

        for(const test of testResult){
            if(test.status_id == 3){
                testCasesPassed++;
                runtime = runtime + parseFloat(test.time);
                memory = Math.max(memory,test.memory);
            }else{
                if(test.status_id == 4){
                    status = 'error';
                    errorMessage = test.stderr;
                }else{
                    status = 'wrong';
                    errorMessage = test.stderr;
                }
            }
        }

        // now store the result in database in userSubmittedProblem
        submittedResult.status = status;
        submittedResult.testCasesPassed = testCasesPassed;
        submittedResult.errorMessage = errorMessage;
        submittedResult.runtime = runtime;
        submittedResult.memory = memory;

        await submittedResult.save();

        //Problem id ko insert krenge user schema ke problem solved me if it is not present there
        if(!req.result.problemSolved.includes(problemId)){     //req.result me user ki sari information hai 
            req.result.problemSolved.push(problemId);
            await req.result.save();
        }

        const accepted = (status == 'accepted')
        // res.status(201).send(submittedResult);
        res.status(201).json({
            accepted,
            totalTestCases: submittedResult.testCasesTotal,
            passedTestCases: testCasesPassed,
            runtime,
            memory
        });
    }
    catch(err){
        console.error(err);
        res.status(500).send("Internal server error: "+err.message);
    }
}

const runCode = async (req,res)=>{
    try{
        const userId = req.result._id;      // jab userMiddleware se authenticate kiya tha to req.result me result ko daal diya tha 
        const problemId = req.params.id;

        const {code,language} = req.body;
        if(!userId || !problemId || !code || !language){
            return res.status(400).send("some field missing");
        }

        //Fetch the problem from the database so that we can get the testcases to run the code submitted by the user 
        const problem = await Problem.findById(problemId);
        if (!problem) {
            return res.status(404).send("Problem not found");
        }

        //submit code to judge0
        const languageId = getLanguageById(language);
        
        const submissions = problem.visibleTestCases.map((testcase)=>({     //making batch for submission
            source_code : code,
            language_id : languageId,
            stdin : testcase.input,
            expected_output :testcase.output
        }))

        const submitResult = await submitBatch(submissions);
        if (!submitResult || !Array.isArray(submitResult)) {
            return res.status(500).send("Failed to submit code to Judge0");
        }

        //making array of tokens 
        const resultToken = submitResult.map((value)=> value.token);
        const testResult = await submitToken(resultToken);

        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = true;
        let errorMessage = null;

        for(const test of testResult){
            if(test.status_id == 3){
                testCasesPassed++;
                runtime = runtime + parseFloat(test.time);
                memory = Math.max(memory,test.memory)
            }else{
                if(test.status_id == 4){
                    status = false;
                    errorMessage = test.stderr;
                }else{
                    status = false;
                    errorMessage = test.stderr;
                }
            }
        }


        // res.status(201).send(testResult);
        res.status(201).json({
            success: status,
            testCases: testResult,
            runtime,
            memory
        });
    }
    catch(err){
        console.error(err);
        res.status(500).send("Internal server error: "+err.message);
    }
}

module.exports = {submitCode,runCode};