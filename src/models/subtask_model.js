import mongoose from "mongoose";
import { Schema } from "mongoose";
import { AvailableTask,TaskStatus } from "../utils/constants.js";
const SubtaskSchema=new Schema({
task:{
    type:Schema.Types.ObjectId,
    required:true,
    ref:"Task"
}
,
status:{
    type:String,
    required:true,
    enum:AvailableTask,
    default:TaskStatus.TODO
},
title:{
    type:String,
    required:true,
    trim:true,
},
createdBy:{
    type:Schema.Types.ObjectId,
    ref:"User",
    required:true
} 


},{
    timestamps:true
})

const SubTask=mongoose.model("SubTask",SubtaskSchema)
export {SubTask}
