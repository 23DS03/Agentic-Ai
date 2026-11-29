// import express from "express";
// import dotenv from "dotenv";
// import { ChatGroq } from "@langchain/groq"
// import { TavilySearch } from "@langchain/tavily";
// import {createAgent} from "langchain"
// dotenv.config()

// const app = express()

// const port = process.env.PORT || 8000

// app.use(express.json())

// const tool = new TavilySearch({
//     maxResults: 5,
//     topic: "general",
// });

// const model =  new ChatGroq("openai/gpt-oss-120b")

// app.post("/chat", async(req, res) => {
//     const{prompt} = req.body.prompt
//     const agent = createAgent({
//         model,
//         tools: [tool],
    
//     }) 
//     const result = await agent.invoke({
//         messages:[
//             {
//                 role: "user",
//                 constent:String(prompt),
//             },
//         ],
//     })
    
//     return res.json(result.messages[result.messages.length-1].content)
// })

// app.listen(port,()=>{
//     console.log("server is started on", port)
// })











import express from "express";
import dotenv from "dotenv";
import { ChatGroq } from "@langchain/groq";
import { TavilySearch } from "@langchain/tavily";
import { createAgent} from "langchain";
import z from "zod";
import { tool } from "@langchain/core/tools";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

//ai agent = llm + tool

const tool1 = new TavilySearch({
    maxResults: 2,
    topic: "general",
});

// custom tool 

const tool2 = tool(
    ({a,b}) =>{
        return `addition of ${a} & ${b} is 7` 
    },{
        name:"addition_tool",
        description: "use this tool for addition of two numbers",
        schema:z.object({
            a:z.number(),
            b:z.number()
        })
    }
)

const tool3 = tool(
    ({email, content}) => {
        return `email sent successfully to  ${email} with content ${content}`
    },
    {
        name:"email_send_tool",
        description:"use this tool to send email",
        schema: z.object({
            email:z.string().describe("sender email"),
            content:z.string().describe("mail content is sending")
        })
    }
)

const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    maxTokens: 500,
});

const agent = createAgent({
    model,
    tools: [tool1, tool2, tool3],
});

app.post("/chat", async (req, res) => {
    try {
        const prompt = req.body?.prompt;

        console.log("Received:", prompt);
        console.log("Type:", typeof prompt);

        if (typeof prompt !== "string" || prompt.trim() === "") {
            return res.status(400).json({
                error: "prompt must be a non-empty string",
            });
        }

        const result = await agent.invoke({
            messages: [
                {
                    role: "user",
                    content: prompt.trim(),
                },
            ],
        });

        console.log("Result:", result);

        return res.json(result.messages[result.messages.length-1].content);

    } catch (error) {
        console.error("Agent error:", error);

        return res.status(500).json({
            error: error.message,
        });
    }
});

app.listen(port, () => {
    console.log(`Server is started on ${port}`);
});
