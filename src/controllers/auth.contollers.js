import { User } from "../models/user_models.js";
import { Apiresponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import {asynchandler} from "../utils/async_handler.js"
//import {generatetemporarytokens} from "../models/user_models.js"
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
 
await user.save({validateBeforeSave:false})//code wait until SAve in DB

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
  /*const uploaded=await uploadOnCloudinary(file.path);
  console.log(uploaded);

 
*/
//ab file hai toh uskaa buffer hoga multer se file.buffer pass krdena cloudinary pe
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


/*
User.create({})
simply combined hai 
const user=new User({......})
await user.Save();


 */
//genertae temporarytoken
const {unhashedtoken,hashedtoken,tokenexpiry}=user.generatetemporarytokens();//i was doing mistake here
// glti yeh ti ki maine yeh joh generatetemporary tokens hai inko bhi import kr rha ta
// but yeh directly user. krke use kr skte hai as they are methods provided to each user

user.emailverificationtoken=hashedtoken
user.emailverificationexpiry=tokenexpiry
// 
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

//step1 take data from the user
const{email,password,username}=req.body
if(!email &&!username){
   throw new ApiError(400,"email and username are required",[])
}
//now if provided correct emial and username
/**
check the database whether the user exist or not 



 */
// i havr to find on the basis of email
const existuser=await User.findOne({email})
if(!existuser){
throw new ApiError(404,"User does not exist , Please register",[])
}
const isMatch=await existuser.isPasswordCorrect(password);// the function i called voh ek promise return krega
// so used await  Promise<True,False> await unwrap krega usko
if(!isMatch){
   throw new ApiError(400,"Password is wrong , Please enter correct password",[])
}
//if it get matched i have to genrate Accesstoken and refreshTOken
const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(existuser._id)// becuase the function is async its return a promise
/**
Promise<{ accessToken: string, refreshToken: string }> 
to get the resolved value we use await


 */
//now we have to send back to user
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
//i am also sending token in response so in app we can get them
//now i have to send these token to user through cookies



})

const LogOut=asynchandler(async(req,res)=>{
  const id =req.user._id
  await User.findByIdAndUpdate(id,{
   $unset:{
      refreshTokens:""// refreshtoken ko empty kr diya
   }
 },{
   new:true
 })
//clear all the traces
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
//we have JWT to verify the req 
//that is also adding the req.user=user
return res.status(200)
.json( new Apiresponse(200,req.user,"User data is"))


})
const ChangePassword=asynchandler(async(req,res)=>{
   const {newPassword,oldPassword}=req.body
   if(!oldPassword || !newPassword){
      throw new ApiError(400,"ALL FIELD ARE REQUIRED");

   }
   const user=await User.findById(req.user._id)
   //we have to compare the whole password first
   const IsCorrectPass=await user.isPasswordCorrect(oldPassword)
   if(!IsCorrectPass){
      throw new ApiError(400,"Old Password is Incorrect",[])

   }
   //but if is correct
   //so
   user.password=newPassword
   await user.save({validateBeforeSave:false})
   //now i have to send a response to the user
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
/**
You don’t need user id first.

👉 The token itself identifies the user. 


 */
user.emailverificationtoken=undefined//why undefined becuase this means filed does not exist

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
 //now i have to check ki joh token aaya hai voh joh DB mai hai match krte hai ki nhi
 if(incomingRefreshToken!==user.refreshTokens)
   {
      throw new ApiError(401,"Unauthorized Access");
  }
//if agr match kr gya toh accesstoken geenrate krenge
const {accessToken,refreshToken:newRefreshToken}=await generateAccessAndRefreshTokens(user._id)
//now ii have to send this token to suer
// so in the form of cookie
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
   // agr exsit krta hai toh hme ek link bhejna hoga email pe 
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
/*const resetPassword=asynchandler(async(req,res)=>{
   const {resetToken}=req.params
   const {newpassword}=req.body
   
   let hashedToken=crypto.createHash("sha256")
   .update(resetToken)
   .digest("hex")
   const user=await User.findOne({forgotPasswordtoken:hashedToken,forgotPasswordExpiry:{$gt:Date.now()}})
   if(!user){
      throw new ApiError(401,"User does not exist")
   }
user.password=newpassword
user.forgetPasswordtoken=undefined
user.forgotPasswordExpiry=undefined
await user.save({validateBeforeSave:false})
return res.status(200)
.json(new Apiresponse(200,{},"Password reset Successfylly"))
})
*/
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