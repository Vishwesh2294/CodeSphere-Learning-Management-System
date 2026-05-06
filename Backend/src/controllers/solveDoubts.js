const {GoogleGenAI} = require("@google/genai");

const solveDoubts = async(req,res) =>{
    try{
        const {messages,title,description,testCases,startCode} = req.body;
        console.log('Incoming messages:', JSON.stringify(messages, null, 2));

        const hasContext =
            (description && description.trim().length > 0) ||
            (Array.isArray(messages) && messages.length > 0) ||
            (Array.isArray(testCases) && testCases.length > 0) ||
            (Array.isArray(startCode) && startCode.length > 0);

            if (!hasContext) {
                return res.status(400).json({
                message:
                    "Problem context is missing. Please provide description, examples, or code.",
                });
            }

        
        const ai = new GoogleGenAI({apiKey: process.env.Gemini_API_Key});

        async function main(){

            // Serialize context clearly
            const examplesText = Array.isArray(testCases) ? testCases.map((ex, i) => `Example ${i+1}:\nInput: ${ex.input}\nOutput: ${ex.output}\nExplanation: ${ex.explanation || ''}`).join('\n\n') : String(testCases || '');
            const startCodeText = Array.isArray(startCode) ? startCode.map(sc => `${sc.language}:\n${sc.initialCode || sc.completeCode || ''}`).join('\n\n') : (startCode || '');

            // Very explicit system / instructions: DO NOT ask for missing info if context present
            const explicitInstruction = [
                "You are an expert Data Structures and Algorithms tutor.",
                "You are GIVEN the full problem context below.",
                "Do NOT ask for the problem statement if any description or examples exist.",
                "If the user asks for a solution, provide:",
                "- clear approach",
                "- complete runnable code",
                "- time and space complexity",
                "Be concise and accurate.",
            ].join(' ');

            console.log('Incoming messages:', JSON.stringify(messages, null, 2));

            // build a single prompt string from messages
            const finalPrompt = [
                explicitInstruction,
                "=== PROBLEM CONTEXT START ===",
                `Title: ${title || 'N/A'}`,
                `Description:\n${description || 'N/A'}`,
                `Examples:\n${testCases || 'N/A'}`,
                `StartCode:\n${startCode || 'N/A'}`,
                "=== PROBLEM CONTEXT END ===",
                "If the user requests solution, provide runnable code and brief explanation. Do NOT ask follow-up questions.",
                "IMPORTANT: If any description or examples exist, NEVER say the context is empty.",
            ].join('\n\n');

            console.log('Final prompt sent to model:', finalPrompt);

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: [
                    { type: 'text', text: finalPrompt }
                ],
                config:{
                    temperature: 0.0,
                    maxOutputTokens: 1024,

                },
            });

            // res.status(201).json({
            //     message:response.text
            // });
            // console.log(response.text);

            console.dir(response, { depth: null });

            const text =
                response?.text ||
                response?.output?.[0]?.content?.find(c => c.type === 'output_text')?.text ||
                response?.output?.[0]?.content?.[0]?.text ||
                response?.candidates?.[0]?.content?.[0]?.text ||
                (typeof response === 'string' ? response : null) ||
                JSON.stringify(response);

            return text;    
            }

            const text = await main();

            console.log('Extracted AI text:', text);

            return res.status(201).json({ message: text ?? 'No text returned from model' });

            // main();

    }catch (err) {
    // Log detailed error so you can see provider error (model not found / 401 / etc.)
    console.error('AI request error:', err);
    if (err?.response) console.error('AI provider response data:', err.response.data || err.response);
    return res.status(err?.status || 500).json({ message: err?.message || 'Internal server error', details: err?.response?.data || null });
  }
}

module.exports = solveDoubts;