const axios = require('axios');

const getLanguageById = (lang) => {
    const language = {
        "c++": 54,
        "cpp": 54,
        "java": 62,
        "javascript": 63,
        "js": 63,
    };

    return language[lang.toLowerCase()];
};


const submitBatch = async (submissions)=>{
    
    const options = {
        method: 'POST',
        url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
        params: {
            base64_encoded: 'false'
        },
        headers: {
            'x-rapidapi-key': 'f2290ca9d9msha109b894ca2eedbp145fe3jsnffb9799a9812',
            'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
            'Content-Type': 'application/json'
        },
        data: {
            submissions
        }
    };

    async function fetchData() {
	    try {
		    const response = await axios.request(options);
		    return response.data;
	    } catch (error) {
            console.error("Judge0 API error:", error.response?.data || error.message);
		    console.error("Submit batch failed:", error.message);
		    throw new Error("Batch submission to Judge0 failed.");
	    }
    }


    return await fetchData();
}

const waiting = (timer) => new Promise(resolve => setTimeout(resolve, timer));

const submitToken = async (resultToken)=>{

    const options = {
    method: 'GET',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
        tokens: resultToken.join(","),
        base64_encoded: 'false',
        fields: '*'
    },
    headers: {
        'x-rapidapi-key': 'f2290ca9d9msha109b894ca2eedbp145fe3jsnffb9799a9812',
    '   x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
    }
    };

    async function fetchData() {
	    try {
		    const response = await axios.request(options);
		    return response.data;
	    } catch (error) {
            console.error("Submit Token failed:", error.message);
            throw new Error("token submission to Judge0 failed.");
		    // console.error(error);
	    }
    }

    while(true){
        const result = await fetchData();   
        // result hme submissions ke form me milta hai jisme statusId , output or bhi bohot chije rehti hai.

        const IsResultObtained = result.submissions.every((r)=> r.status_id > 2);

        if(IsResultObtained)
            return result.submissions;

        await waiting(1000);   // wait isliye ki agar result obtained nhi hota hai to dubara se command 1 sec baad execute ho 
    }    
}

module.exports = {getLanguageById,submitBatch,submitToken};


// status Id ->
// [
//   {
//     "id": 1,
//     "description": "In Queue"
//   },
//   {
//     "id": 2,
//     "description": "Processing"
//   },
//   {
//     "id": 3,
//     "description": "Accepted"
//   },
//   {
//     "id": 4,
//     "description": "Wrong Answer"
//   },
//   {
//     "id": 5,
//     "description": "Time Limit Exceeded"
//   },
//   {
//     "id": 6,
//     "description": "Compilation Error"
//   },
//   {
//     "id": 7,
//     "description": "Runtime Error (SIGSEGV)"
//   },
//   {
//     "id": 8,
//     "description": "Runtime Error (SIGXFSZ)"
//   },
//   {
//     "id": 9,
//     "description": "Runtime Error (SIGFPE)"
//   },
//   {
//     "id": 10,
//     "description": "Runtime Error (SIGABRT)"
//   },
//   {
//     "id": 11,
//     "description": "Runtime Error (NZEC)"
//   },
//   {
//     "id": 12,
//     "description": "Runtime Error (Other)"
//   },
//   {
//     "id": 13,
//     "description": "Internal Error"
//   },
//   {
//     "id": 14,
//     "description": "Exec Format Error"
//   }
// ]