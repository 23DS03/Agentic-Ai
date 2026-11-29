import express from "express";
import dotenv, { config } from "dotenv" ;
import { ChatGroq } from "@langchain/groq";
import { TavilySearch } from "@langchain/tavily";
//import { createAgent} from "langchain";
import {ToolNode} from "@langchain/langgraph/prebuilt";
import z from "zod";
import { tool } from "@langchain/core/tools";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
dotenv.config()

const app = express()

const port = process.env.PORT || 8000

app.use(express.json());


// const tool1 = new TavilySearch({
//     maxResults: 2,
//     topic: "general",
// });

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
// LangGraph
const tools = [tool2, tool3]

const model = new ChatGroq("openai/gpt-oss-120b").bindTools(tools)

const toolNode = new ToolNode(tools)

const agent = async (state) =>{
    const result = await model.invoke(
        state.messages
    )

    return{
        messages:[result]
    }
}

const shouldContinue = async(state) =>{
    console.log(state)
    if (state.messages[state.messages.length-1].tool_calls.length>0){
        return "tool_node"
    }else{
        return "__end__"
    }
}

const graph = new StateGraph(MessagesAnnotation)
.addNode("agent", agent)
.addNode("tool_node", toolNode)
.addEdge("__start__", "agent")
.addConditionalEdges("agent", shouldContinue )
.addEdge("tool_node", "agent")
.compile()

app.post("/chat", async (req, res) => {
    const {prompt} = req.body
    const result = await graph.invoke({
        messages:[
            {

                role:"user",
                content:prompt

            }
        ]
    })
    return res.json(result.messages[result.messages.length-1])
})

app.listen(port, () => {
    console.log(`Server is started on ${port}`);
});

