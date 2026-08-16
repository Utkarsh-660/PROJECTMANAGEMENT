import mongoose from "mongoose";
import { Schema } from "mongoose";
import { AvailableTask } from "../utils/constants.js";
import { TaskStatus } from "../utils/constants.js";
const taskschema=new Schema({
project:{
    type:Schema.Types.ObjectId,
    ref:"Project",
    required:true
},
status:{
    type:String,
    enum:AvailableTask,
    default:TaskStatus.TODO,
    required:true
},
title:{
    type:String,
    required:true
},

description:String,
assignedBy:{
    type:Schema.Types.ObjectId,
    ref:"User",
},
assignedTo:{
    type:Schema.Types.ObjectId,
    ref:"User",

}
,
attachments:{
    type:[{
        url:String,
        mimeType:String,
        size:Number
    }]
    ,default:[]
}

},
{
    timestamps:true
})

const Task=mongoose.model("Task",taskschema)
export {Task};

/**
{
  _id: ObjectId("64fabc1234567890abcd1111"),

  project: ObjectId("64fabc1234567890abcd2222"),

  status: "TODO",

  title: "Build Login API",

  description: "Implement JWT authentication",

  assignedTo: ObjectId("64fabc1234567890abcd3333"),

  assignedBy: ObjectId("64fabc1234567890abcd4444"),

  attachments: [
    {
      url: "https://example.com/file1.png",
      mimeType: "image/png",
      size: 2048
    },
    {
      url: "https://example.com/doc.pdf",
      mimeType: "application/pdf",
      size: 5096
    }
  ],

  createdAt: ISODate("2026-07-09T10:30:00Z"),
  updatedAt: ISODate("2026-07-09T10:30:00Z"),

  __v: 0
} 





 */









