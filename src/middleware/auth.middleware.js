import { ApiError } from "../utils/api-error.js";
import {asynchandler} from "../utils/async_handler.js"
import { User } from "../models/user_models.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv"
import mongoose from "mongoose";
import { Project } from "../models/project_models.js";
import { ProjectMember } from "../models/projectmember_model.js";
  dotenv.config({
    path:"./.env"
  }); 

const JWTverify=asynchandler(async(req,res,next)=>{

const token=req.cookies?.accesstoken|| req.header("Authorization")?.replace("Bearer ","") 
//mujhe direct value nhi chiaye kyuki usme Bearer bhi hoga-->  Bearer accesstoken
if(!token){
    throw new ApiError(401,"Unauthrized request");
}
//if i got the token so that is encoded toh hm logo ko use decode 
//krna pdega aur JWT provide that
const decodedtoken=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
if(!decodedtoken){
    throw new ApiError(401,"Your token is not valid")
}
//now i have to get the things which i passed while creating this
const id=decodedtoken?._id
const user=await User.findById(id).select("-password -refreshTokens -emailverificationtoken -emailverificationexpiry");
if(!user){
    throw new ApiError(401,"Invalid Access token")
} 
//if exsit so take the req and just pass it to next
//by addind the info to the req
req.user=user
 return next()

})


 const validateProjectPermission=(roles=[])=>{
  
  return asynchandler(async(req,res,next)=>{
  const {projectId}=req.params
  const project=await Project.findById(projectId)
  if(!project){
    throw new ApiError(404,"Project  does not exist");
  }
  const projectmem=await ProjectMember.findOne({
    project:new mongoose.Types.ObjectId(projectId),
    user:new mongoose.Types.ObjectId(req.user._id)});
  if(!projectmem){
    throw new ApiError(404,"Project  member does not exist");

  }

  const role=projectmem.role
  if(!roles.includes(role)){
throw  new ApiError(403,"You are not allowed to do this operation");

  }
  //otherwise move to the contoller // means barrier pass kr skte ho
next();



  })

  
}

export {JWTverify, validateProjectPermission};
/*
Agar tujhe fixed, ek hi tarah ka middleware chahiye (jaise JWT check, jo hamesha same rehta hai) → seedha asynchandler(...) likh do, dabba already ready hai.
Agar tujhe middleware customize karna hai har route pe (jaise roles alag-alag: kahin [ADMIN], kahin [ADMIN, MEMBER]) → tujhe ek machine chahiye jo har baar naya dabba banaye based on input — isliye woh ek function-returning-function hota hai, aur usme return zaroori hai.

validateProjectPermission([ADMIN]) vs validateProjectPermission([ADMIN, MEMBER]) — dono baar alag dabba ban raha hai, roles ke hisaab se. Isi wajah se ye machine hai, seedha dabba nahi — aur machine ko apna output return karna hi padta hai.


*/
