import { User } from "../models/user_models.js";
import { Apiresponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import {asynchandler} from "../utils/async_handler.js"

import { sendemail } from "../utils/mailgen.js";
import {userverificationemailgen,forgetpasswordemailgen} from "../utils/mailgen.js"
import jwt from "jsonwebtoken"
import crypto from "crypto"
import uploadBufferToCloudinary from "../utils/cloudinary.js"
const generateAccessAndRefreshTokens=async(userId)=>{
   try{
   const user=await User.findById(userId);
   console.log(userId)//awiat es wjh se kyuki db ha
   if(!user){
      throw new ApiError(404,"User does not exist",[]);
   }
 const refreshToken=user.generateRefreshToken()
  const accessToken= user.createAccesstoken()
   user.refreshTokens=refreshToken
 
await user.save({validateBeforeSave:false})

   return {accessToken,refreshToken};


   }
   catch(err){
      console.log(err)
      throw new ApiError(500,"Something went wrong while genrating tokens",[])
   }
}


const registeruser=asynchandler(async(req,res)=>{

const {email,username,password}=req.body

   const existuser= await User.findOne({
    $or:[{username},{email}]
 })
 if(existuser){
   throw new ApiError(409,"User already exist with same email or username",[]);
 }

  const file=req.file
  console.log(file.buffer)
  if(!file){
   throw new ApiError(400,"avatar is not received")

  }
  

 
*/

const result=await uploadBufferToCloudinary(file.buffer,"avatars")
const avatarUrl=result.secure_url;


const user=await User.create({
   email,
   password,
   username,
   isEmailverified:false,
   avatar:{
      url:avatarUrl,
      
   }
})





 

const {unhashedtoken,hashedtoken,tokenexpiry}=user.generatetemporarytokens();//i was doing mistake here


user.emailverificationtoken=hashedtoken
user.emailverificationexpiry=tokenexpiry

await user.save({validateBeforeSave:false})

await sendemail({
   email:user?.email,
   subject:"Please verify",
   mailgencontent: userverificationemailgen(user.username,
`${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unhashedtoken}`
   ),

});


const createduser=await User.findById(user._id).select(
  "-password -refreshTokens -emailverificationtoken -emailverificationexpiry" 
);
if(!createduser){
   throw new ApiError(500,"Something went wrong while registering the user")
}

return res.status(200)
.json(new Apiresponse(200,createduser,"successfully registered to our platform and verification email is send on your"))
})




const login=asynchandler(async(req,res)=>{


const{email,password,username}=req.body
if(!email &&!username){
   throw new ApiError(400,"email and username are required",[])
}
 




const existuser=await User.findOne({email})
if(!existuser){
throw new ApiError(404,"User does not exist , Please register",[])
}
const isMatch=await existuser.isPasswordCorrect(password);// the function i called voh ek promise return krega

if(!isMatch){
   throw new ApiError(400,"Password is wrong , Please enter correct password",[])
}

const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(existuser._id)



 */

const LoggedIn=await User.findById(existuser._id).select(
   " -password -emailverificationtoken -emialverificationexpiry -refreshTokens")
   const options={
      httpOnly:true,
      secure:true,
      sameSite:"strict"
   }
return res.cookie("accesstoken",accessToken,options)
.cookie("refreshtoken",refreshToken,options)
.status(200).json(new Apiresponse(200,{
user:LoggedIn,
accesstoken:accessToken,
refreshtoken:refreshToken,


},"Successfully logged in"))




})

const LogOut=asynchandler(async(req,res)=>{
  const id =req.user._id
  await User.findByIdAndUpdate(id,{
   $unset:{
      refreshTokens:""
   }
 },{
   new:true
 })

const options={
   httpOnly:true,
   secure:true
}
return res.
clearCookie("accesstoken",options)
.clearCookie("refreshtoken",options).
status(200).
json(new Apiresponse(200,{},"Logout successfull"))
})

const CurrentUser=asynchandler(async(req,res)=>{

return res.status(200)
.json( new Apiresponse(200,req.user,"User data is"))


})
const ChangePassword=asynchandler(async(req,res)=>{
   const {newPassword,oldPassword}=req.body
   if(!oldPassword || !newPassword){
      throw new ApiError(400,"ALL FIELD ARE REQUIRED");

   }
   const user=await User.findById(req.user._id)
  
   const IsCorrectPass=await user.isPasswordCorrect(oldPassword)
   if(!IsCorrectPass){
      throw new ApiError(400,"Old Password is Incorrect",[])

   }
  
   user.password=newPassword
   await user.save({validateBeforeSave:false})
  
   return res.status(200)
   .json(new Apiresponse(200,`Password Successfully Changed from ${oldPassword} to ${newPassword}`));
  
})
const VerifyEmail=asynchandler(async(req,res)=>{
const {VerificationToken}=req.params
if(!VerificationToken){
   throw new ApiError(400,"Email verification Token is missing")

}
console.log(VerificationToken)
//so once we hvae the token we have t oencrypt it again
const hashtoken=crypto.createHash("sha256")
.update(VerificationToken)
.digest('hex');

const user=await User.findOne({emailverificationtoken:hashtoken,emailverificationexpiry:{$gt:Date.now()}})
if(!user){
   console.log(user)
   throw new ApiError(400,"Verification token does not match ")
}

user.emailverificationtoken=undefined

user.emailverificationexpiry=undefined
user.isEmailverified=true
await user.save({validateBeforeSave:false})

return res.status(200).json(new Apiresponse(200,"Successfully registered"))
})
const resendEmailVerification=asynchandler(async(req,res)=>{
  const user=await User.findById(req.user?._id)
  if(!user){
   throw new ApiError(401,"Unauthorized request || please LOgin")

  }
  const {unhashedtoken,hashedtoken,tokenexpiry}=user.generatetemporarytokens()
  user.emailverificationexpiry=tokenexpiry
  user.emailverificationtoken=hashedtoken
  await user.save({validateBeforeSave:false})
  //mtlb exist krta hai user
  sendemail({
   email:user.email,
   subject:"Please Verfiy",
   mailgencontent:userverificationemailgen(user.username,
      `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unhashedtoken}`
   )

  })
res.status(200).
json(new Apiresponse(200,{},"mail has been sent to you r ID"))
})
const refreshAccessToken=asynchandler(async(req,res)=>{
   const incomingRefreshToken=req.cookies.refreshtoken ||req.body["refreshToken"]
   console.log(req.cookies)
   console.log(req.body)
   console.log(incomingRefreshToken)
   if(!incomingRefreshToken){
      throw new ApiError(401,"unauthorized access");

   }
try {
  const decodedtoken= jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)
 const user=await User.findById(decodedtoken?._id)
 if(!user){
   throw new ApiError(401,"hew");
 }

 if(incomingRefreshToken!==user.refreshTokens)
   {
      throw new ApiError(401,"Unauthorized Access");
  }

const {accessToken,refreshToken:newRefreshToken}=await generateAccessAndRefreshTokens(user._id)

const options={
   httpOnly:true,
   secure:true
}
res.cookie("accessToken",accessToken,options)
.cookie("refreshToken",newRefreshToken,options)
.status(200)
.json(new Apiresponse(200,{accessToken,refreshToken:newRefreshToken},"Access token refreshed"))



} catch (error) {
   throw new ApiError(401,error?.message || "Invalid refresh token")
   
}
})
const forgotPasswordRequest=asynchandler(async(req,res)=>{
   const {email}=req.body
   const user=await User.findOne({email})
   if(!user){
      throw new ApiError(404,"User does not exist")

   }

   const {hashedtoken,unhashedtoken,tokenexpiry}=user.generatetemporarytokens()
   user.forgotPasswordtoken=hashedtoken
   user.forgotPasswordExpiry=tokenexpiry
  await user.save({validateBeforeSave:false})
  await sendemail({
      email:user.email,
      subject:"Forgot password email",
      mailgencontent:forgetpasswordemailgen(user.username,`${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${
         unhashedtoken}`)
   })
   console.log(unhashedtoken);
   
   return res.status(200)
   .json(new Apiresponse(200,"Password recovery Email is send to your email"))
})

const resetPassword = asynchandler(async (req, res) => {
   const { resetToken } = req.params;
   const { newPassword } = req.body;
console.log(resetToken,"HELLO")
   if (!resetToken) {
      throw new ApiError(400, "Reset token missing");
   }

   const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

   const user = await User.findOne({
      forgotPasswordtoken: hashedToken,
      forgotPasswordExpiry: { $gt: Date.now() }
   });
   if (!user) {
      throw new ApiError(400, "Invalid or expired token");
   }

   user.password = newPassword;
   user.forgotPasswordtoken = undefined;
   user.forgotPasswordExpiry = undefined;

   await user.save({ validateBeforeSave: false });

   return res.status(200).json(new Apiresponse(200, {}, "Password reset successful"));
});

export {registeruser,login,LogOut,resetPassword,CurrentUser,ChangePassword,VerifyEmail,
   resendEmailVerification,refreshAccessToken,forgotPasswordRequest};
