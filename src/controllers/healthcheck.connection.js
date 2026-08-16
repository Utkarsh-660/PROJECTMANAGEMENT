import {Apiresponse} from "../utils/api-response.js"
// express hr controller ko req and res object k access deta hai 
import {asynchandler} from "../utils/async_handler.js"
import express from "express"
const healthcheck=asynchandler(async(req,res,next)=>{
    res.status(200)
    .json(new Apiresponse(200 ,{},"server is still running"))
})
export {healthcheck}

//const healthcheck=async(req,res)=>{
  /*  try{
        await
        return res.status(200)
        .json(new Apiresponse(200,{},"Server is working"))
    }
    catch(error){
        return next(error)

    }
}
    */
