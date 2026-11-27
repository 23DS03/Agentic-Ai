import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { ChatGroq } from "@langchain/groq"
dotenv.config()

const app = express()

const port = process.env.PORT || 8000

const ai = new ChatGroq({
    apiKey:process.env.GROQ_API_KEY
})

app.use(express.json())

const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "openai/gpt-oss-120b",
    temperature: 0,
    maxRetries: 2,
});


app.post("/chat", async(req, res) => {
    const{prompt} = req.body


    const result = await llm.invoke([
    {
      role: "system",
      content: "You are a helpful AI assistant. Answer the user's questions clearly and accurately.",
    },
    { role: "user", 
      content: prompt 
    },
])
    return res.json(result.text)
})



app.listen(port,()=>{
    console.log("server is started on", port)
})
