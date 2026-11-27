import express from "express";
import dotenv from "dotenv";
import { ChatGroq } from "@langchain/groq"
dotenv.config()

const app = express()

const port = process.env.PORT || 8000

app.use(express.json())


app.post("/chat", async(req, res) => {
    const{prompt} = req.body
    const model =  new ChatGroq("openai/gpt-oss-120b")
    const result = await model.invoke(prompt)
    return res.json(result.text)
})

app.listen(port,()=>{
    console.log("server is started on", port)
})
