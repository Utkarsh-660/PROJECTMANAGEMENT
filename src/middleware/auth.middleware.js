import { ApiError } from "../utils/api-error.js";
import {asynchandler} from "../utils/async_handler.js"
import { User } from "../models/user_models.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv"
  dotenv.config({
    path:"./.env"
  });

const JWTverify=asynchandler(async(req,res,next)=>{

const token=req.cookies?.accesstoken|| req.header("Authorization")?.replace("Bearer ","") 
//mujhe direct value nhi chiaye kyuki usme Bearer bhi hoga-->  Bearer accesstoken
if(!token){
    throw new ApiError(401,"Unauthrized reques");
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
next()

})
export {JWTverify};