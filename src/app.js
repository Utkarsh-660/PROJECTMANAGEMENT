import cors from "cors"
import express from 'express'
import { DBconnect } from './db/db.js'
import cookieParser from "cookie-parser"

const app=express()


//basic configuration
app.use(express.json({limit:"16kb"}))
app.use(express.urlencoded({limit:"16kb",extended:true}))
app.use(express.static("public"))
app.use(cookieParser())
DBconnect()

//cors configuration
//i want to tell where my frontent lies
//etc
/*
cors take an object

*/
app.use(cors({
    origin:process.env.CORS_ORIGIN?.split(",") ||"http://localhost:5173",
    credentials:true,
    methods:["GET","POST","PATCH","PUT","DELETE"],
    allowedHeaders:["Content-Type","Authorization"]

}))

import healthcheck_router from "./routes/healthcheck_router.js"
import authRouter from "./routes/auth_router.js"
import projectRouter from "./routes/project_router.js"
import taskRouter from "./routes/task_routes.js"
app.use("/api/v1/auth",authRouter)
app.use("/api/v1/projects",projectRouter)
app.use("/api/v1/tasks",taskRouter)
app.use("/api/v1/healthcheck",healthcheck_router)
app.get("/",(req,res)=>
{
    res.send("health check");
})


// ____________________
//  error handeling 
export default app;