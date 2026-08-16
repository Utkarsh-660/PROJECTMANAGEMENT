import { Schema } from "mongoose";
import mongoose from "mongoose"
import bcrypt, { hash } from "bcrypt"
import jwt from "jsonwebtoken"
import dotenv from"dotenv"
import crypto from "crypto"
//now there is no need to store the path as the file
// is not stored in localdisk we can store public  id
dotenv.config()
const userSchema =new Schema({

    avatar:{
        type:{
            url:String,
            
        },
        default:{
            url:``,
            
            // local path will be empty because there is no localpath when there is no image

        }
    }
    //defining the USername Schema
  ,  username:{
        type:String,
        required:true,
        lowercase:true,
        trim:true,
        index:true,
        unique:true,

    }
    //email
   , email:{
        type:String,
        required:true,
        trim:true,
        unique:true,
    }
   , fullname:{
    type:String,
    trim:true,
  

   }
,
password:{
    type:String,
    required:[true,"Password is wrong"],
    trim:true,
     
},
isEmailverified:{
type:Boolean,
default:false,
},
refreshTokens:{
    type:String,

},
forgotPasswordtoken:{
    type:String,
},
forgotPasswordExpiry:{
    type:Date,
},
emailverificationtoken:{
    type:String,

},
emailverificationexpiry:{
    type:Date,
}

},{
    timestamps:true,

},
);

userSchema.pre("save",async function(){
if(!this.isModified("password")) return  ;

   this.password= await bcrypt.hash(this.password,10);
   
    // aur mai yeh nhi chahta ki jbhi koi properties change ho baar baar hash ho toh condition lgao

})
userSchema.methods.isPasswordCorrect=async function(password){
  return  await bcrypt.compare(password,this.password)//
  /**
   * //but when i will call this will return a promise as await toh ahi but async vapis use wrap krdega promise mai
   this.password mean password stored in mongoDb
   mongodb store hashed password
   bcrypt internally perform the same hash rules on the password provided by the user
   and compare it  
   */
}
userSchema.methods.createAccesstoken=function(){
    //jwt.sign(header,secret)
  // i willl returnn this jb bhi koi use krega use token mil jayega

  return  jwt.sign({
        _id:this._id,
        email:this.email,
        username:this.username, },
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn:process.env.ACCESS_TOKEN_EXPIRY}
    );

};
userSchema.methods.generateRefreshToken=function(){
  return  jwt.sign(
        {
            _id:this._id,
            
        },
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn:process.env.REFRESH_TOKEN_EXPIRY}
    )
}
//to generate the temporary token we use crypto module of nodejs
//hm log ek string leke bhi genrate kr skte te but yeh crypto used in production


userSchema.methods.generatetemporarytokens=function()
{
const unhashedtoken=crypto.randomBytes(20).toString("hex")
//ab hash token kaise generte kre
const hashedtoken=crypto.createHash("sha256")
.update(unhashedtoken)
.digest("hex")
 
// expiry bhi decide krni hogi
const tokenexpiry=Date.now()+20*60*1000//20mins
return {unhashedtoken,hashedtoken,tokenexpiry};
}

const User=mongoose.model("User",userSchema)
export {User};
// at the end the User wriiten inside the model will be changed to users to its plural form 