import { Schema } from "mongoose";
import mongoose from "mongoose";
import { UserRoleEnum, Uservalues } from "../utils/constants.js";

const projectmemberschema=new Schema({
 user:
 {
    type:Schema.Types.ObjectId,
    ref:"User",
    required:true,
 },
project:{
    type:Schema.Types.ObjectId,
    ref:"Project",
required:true

}
,
role:{
 type:String,
 enum:Uservalues,
 default:UserRoleEnum.MEMBER
}
})
const ProjectMember=mongoose.model("ProjectMember",projectmemberschema)
export {ProjectMember};