import { asynchandler } from "../utils/async_handler.js";
import {Task} from "../models/task_models.js"
import { SubTask } from "../models/subtask_model.js";
import { Project } from "../models/project_models.js";
import { ApiError } from "../utils/api-error.js";
import { Apiresponse } from "../utils/api-response.js";
import { User } from "../models/user_models.js";
import mongoose from "mongoose";

//create Task
import { ProjectMember } from "../models/projectmember_model.js";
import uploadBufferToCloudinary from "../utils/cloudinary.js";

const CreateTask=asynchandler(async(req,res)=>{
    const {projectId}=req.params
    const{description,status,assignedTo,title}=req.body
    const project=await Project.findById(projectId);
    if(!project){
        throw new ApiError(400,"Project does not exist");
    }
    const files=req.files||[]
    const attachments=[]
    //empty array so map lgane pe crash n aho
  /* const attachments= files.map((file)=>{
        return({
            url:`${process.env.SERVER_URL}/images/${file.filename}`,
            mimetype:file.mimetype,
            size:file.size
        })
            Cloudinary se url lo aur attachmnet ke url mai dal ke user
            //model mai save kro

    })*/ 
  /* for (const file of files) {
    //checking whether the file is uploaded or not
    const upload=await uploadOnCloudinary(file.filepath)
    if(upload){
        attachments.push({
            url:upload.url,
            mimetype:file.mimetype,
            size:file.size,

        })
    }
    
   }*/
   //handling the files
   for (const file of files) {
  const result=  await uploadBufferToCloudinary(file.buffer,"taskattachments")
  attachments.push({
   url:result.secure_url,
   mimeType:result.resource_type,
   size:result.bytes

  })
    
   }


//now create task
const task=await Task.create({
    title,
    description,
    status,
    project:new mongoose.Types.ObjectId(projectId),
    assignedTo:assignedTo?new mongoose.Types.ObjectId(assignedTo):undefined,
    assignedBy:new mongoose.Types.ObjectId(req.user._id),
    attachments
})
return res.status(200)
.json(new Apiresponse(201,task,"Task is created Successfully"))
})
const UpdateTask=asynchandler(async(req,res)=>{
const {projectId,taskId}=req.params
const {description,status,assignedTo}=req.body//se ayega
// check kro agr teeno he
//checking whether the project exist or not
const project=await Project.findById(projectId)
if(!project){throw new ApiError(404,"Project does not exist");
}
// now check wheter the task exist or not
const task=await Task.findById(taskId);
if(!task){
    throw new ApiError(404,"Task does not exist")
}

if(description===undefined && status===undefined && assignedTo===undefined){
    throw new ApiError(400,"Atleast one field is required to update the task");
}
if(assignedTo!==undefined){
    const member=await ProjectMember.findOne({
        project:new mongoose.Types.ObjectId(projectId),
        user:new mongoose.Types.ObjectId(assignedTo)
    })
    if(!member){
        throw new ApiError(400,"Assigned member is not a proejct member")
    }
    task.assignedTo=assignedTo
}
if(description!==undefined){
    task.description=description
}
if(status!==undefined){
    task.status=status
}
await task.save(``)

return res.status(200)
.json(new Apiresponse(200,task,"Successfully uppdated the field provided"))

})
const DeleteTask=asynchandler(async(req,res)=>{
const {projectId,taskId}=req.params
const project=await Project.findById(projectId)
if(!project){
    throw new ApiError(404,"Project does not exist");
}
const task=await Task.findById(taskId);
if(!task){
    throw new ApiError(404,"Task does not exsit")

}
await Task.findByIdAndDelete(task._id);
return res.status(200)
.json(new Apiresponse(200,{},"Successfully deleted the task"))
})
const GetTasks=asynchandler(async(req,res)=>{
const {projectId}=req.params
const project= await Project.findById(projectId);
if(!project){
    throw new ApiError(404,"Project does not exist");

}
const tasks=await Task.find({
    project:new mongoose.Types.ObjectId(projectId)
    //task mai bhut saare shcema hai if you want kuch fileds from
    //that schema use ,poplulate
}).populate("assignedTo","avatar username fullname")

res.status(200)
.json(new Apiresponse(200,tasks,"Successfully fetched the Tasks"))
})
const GetTaskById=asynchandler(async(req,res)=>{
    const {taskId}=req.params
    const task=await Task.aggregate([
        {
            $match:{_id:new mongoose.Types.ObjectId(taskId)}
        },
        {
            $lookup:{
                from:"users",
                localField:"assignedTo",
                foreignField:"_id",
                as:"assignedTo",
                pipeline:[
                    {
                       $project:{ _id:1,
                        username:1,
                        fullname:1
                        ,
                        avatar:1,
                    }}
                ]
            }
        },
        //lookup to subtask
        {
       $lookup:{
        from:"subtasks",
        localField:"_id",
        foreignField:"task",
        as:"subtasks",
        pipeline:[
            {
                $lookup:{
                    from:"users",
                    localField:"createdBy",
                    foreignField:"_id",
                    as:"createdBy",
                    pipeline:[
                        {
                          $project:{
                            _id:1,
                            username:1,
                            fullname:1,
                            avatar:1,
                          }
                        }
                        
                    ]
                }

            },
            {
                        $addFields:{
                            createdBy:{
                                $arrayElemAt:["$createdBy",0]
                            }
                        }
                       }
        ]
       }
        },
        {
            $addFields:{
                assignedTo:{
                    $arrayElemAt:["$assignedTo",0]
                }
            }
        }

    ])
    if(!task ||task.length===0){
        throw new ApiError(404,"Task not found");
    }
    //sarre aggregate function hme array return krte hai 
    // to task[0] use kiya ki direct object mil jaye vrna output mai [{}] aisa milgea
    return res.status(200).json(new Apiresponse(200,task[0],"Task feteced sucuceslfu by id"))
})


const CreateSubTask=asynchandler(async(req,res)=>{
// api/v1/projects/:projectId/t/:taskId/subtasks
const {projectId,taskId}=req.params
const {title,status}=req.body
// phele check kro ki project and task exist or not
const project= await Project.findById(projectId)
if(!project){
    throw new ApiError(400,"Project does not exist");
}
const task= await Task.findById(taskId);

if(!task){
    throw new ApiError(400,"Task does not exist")
}
const subtask=SubTask.create({
task:new mongoose.Types.ObjectId(task._id),
title:title,
status:status,
createdBy:req.user._id
})


return res.status(200)
.json(new Apiresponse(200,subtask,"Subtask created succesfully"))
})
const DeleteSubTask=asynchandler(async(req,res)=>{
// `DELETE /:projectId/st/:subTaskId` - Delete subtask (secured, Admin/Project Admin)
const {projectId,subTaskId}=req.params

const project= await Project.findById(projectId)
if(!project){
    throw new ApiError(400,"Project does not exist")
}
const subtask=await SubTask.findById(subTaskId)
if(!subtask)
{
    throw new ApiError(404,"Subtask does not exist")
}

const deleteSubtask=await SubTask.findByIdAndDelete(subTaskId)
if(!deleteSubtask){
    throw new ApiError("400","SUbtask does not exist");
}
return res.status(200)
.json(new Apiresponse(200,{},"SubTask deleted successfully"))
})



export{
    CreateTask,
    UpdateTask,
    DeleteTask,
    GetTasks,
    GetTaskById,
    CreateSubTask,
    DeleteSubTask,
}
