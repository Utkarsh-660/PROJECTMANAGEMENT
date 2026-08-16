import { User } from "../models/user_models.js";
import {Project} from "../models/project_models.js"
import { ProjectMember } from "../models/projectmember_model.js";
import { asynchandler } from "../utils/async_handler.js";
import { Apiresponse } from "../utils/api-response.js";
import {ApiError} from "../utils/api-error.js"
import mongoose, { Mongoose, Types } from "mongoose";
import { UserRoleEnum, Uservalues } from "../utils/constants.js";
import { MemberaddEmail, sendemail } from "../utils/mailgen.js";
const CreateProject=asynchandler(async(req,res)=>{
const {name,description}=req.body
const project=await Project.create({
   name,
   description,
   createdBy:new mongoose.Types.ObjectId(req.user._id)
})
//if someone created this project we should update the project member also
await ProjectMember.create({
    user:new mongoose.Types.ObjectId(req.user._id),
    project:new mongoose.Types.ObjectId(project._id),
    //update the role
    role:UserRoleEnum.ADMIN

})
//now to send the response
return res.status(200)
.json(new Apiresponse(200,project,"Project created Successfully"))
})



const UpdateProject=asynchandler(async(req,res)=>{
    const {name,description}=req.body// as i am allowing to update only particular fields
    //so this will be a Patch req
    //first i have to get the id 
    //then check whether that project exist or not
    //if exist so chnage otherwise throw an error
    //
    //const Projectid=req.params.id
    const {projectId}=req.params
    const project=await Project.findByIdAndUpdate(projectId,{
       name: name,
        description:description,
    },{new:true});
    if(!project){
        throw new ApiError(404,"This project does not exist",[])
    }

    //if it exist i will change the name and descirption
    

    return res.status(200)
    .json(new Apiresponse(200,project,"Project autom"))
})
const DeleteProject=asynchandler(async(req,res)=>{
const {projectId}=req.params
const project=await Project.findByIdAndDelete(projectId)
if(!project)
{
    throw new ApiError(404,"Project does not exist");

}
//
 return res.status(200).
json(new Apiresponse(200,"Project is successfully deleted"));

})



const GetProjects=asynchandler(async(req,res)=>{
    const id=req.user._id
   const projects= await ProjectMember.aggregate([
        //sarre membership le aao 
        {$match:{user:new mongoose.Types.ObjectId(id)}},
        {
            $lookup:{
                from:"projects",
                localField:"project",
                foreignField:"_id",
                as:"project",
                pipeline:[{
                    $lookup:{
                        from:"projectmembers",
                        localField:"_id",
                        foreignField:"project",
                        as:"projectmembers"

                    }
                },
                {
                    $addFields:{
                        members:{
                            $size:"$projectmembers"
                        }
                    }
                }
                ]
            }    
        },
        {
            $unwind:"$project"
        },
        {
            $project:{
                project:{
                    _id:1,
                    name:1,
                    description:1,
                    members:1,
                    createdBy:1,
                    createdAt:1,
                },
                role:1,
                _id:0
            }
        }
    ])
    return res.status(200).json(new Apiresponse(200,projects,"Successfuly fetched the Projects"))
})
const GetProjectById=asynchandler(async(req,res)=>{
    const {projectId}=req.params
    // or we can get from body if user provided
    const project=await Project.findById(projectId)
    
// internally ye ban jaata hai: findOne({ _id: projectId })
if(!project){
    throw new ApiError(404,"Project does not exist");
}
// agr hai toh
res.status(200)
.json(new Apiresponse(200,project,"Successfully fetched the project details"))
})




const AddmemberToProject=asynchandler(async(req,res)=>{
    const {projectId}=req.params
    const {email,role}=req.body
    const project=await Project.findById(projectId);
    if(!project){
        throw new ApiError(404,"Project does not exist");
    }
    const user=await User.findOne({email});// becuae agr find use kiya toh voh ek empty array dega..aur user does onot exist vala part hoga he nhi
    if(!user){
        throw new ApiError(404,"User does not exsit with the given id");
    }
const existmember=await ProjectMember.findOne({user:new mongoose.Types.ObjectId(user._id),
    project:new mongoose.Types.ObjectId(projectId)});
    if(existmember){
        throw new ApiError(404,"Project member already exist in the given project");
    }

    await ProjectMember.create({
        user:new mongoose.Types.ObjectId(user._id),//yha pe ek glti kri maine uski id dedi jinse request mari haireq.user_id
        project:new mongoose.Types.ObjectId(projectId),
        role:role,

    })
    sendemail(
        {
           email:email,
           subject:"Added to the project by the admin",
           mailgencontent:MemberaddEmail(user.username,project.name,role)


        }
    )
return res.status(200)
.json(new Apiresponse(200,"Member addded successfully to the project and the email is sended to the member"))

})
const ProjectDetails=asynchandler(async(req,res)=>{
    const {projectId}=req.params
    const project= await Project.findById(projectId)
    if(!project){
        throw new ApiError(404,"Project does not exist");
    }
    const projectMembers=await ProjectMember.aggregate([
 {
    $match:{
        project:new mongoose.Types.ObjectId(projectId),
    }
 },{
    $lookup:{
        from:"users",
        localField:"user",
        foreignField:"_id",
        as:"user",
        pipeline:[
            {
                $project:{
                    name:1,
                fullname:1,
                _id:1,
                avatar:1,

                           
            }
            }
        ]
    }

 },
 {
    $addFields:{
        user:{
            $arrayElemAt:["$user",0]

        }
    }
 },
 {
    $project:{
        user:1,
        _id:0,
        role:1,
        createdAt:1,
        updaatedAt:1,
    }
 }

    ])
    return res.status(200).
    json(new Apiresponse(200,projectMembers,"Successfully fetched the project members"))

})
//as the req url is /projectId/member/userId
const UpdateMemberRole=asynchandler(async(req,res)=>{
 const {projectId,userId}=req.params
 const {newRole}=req.body
 //userId hogi voh Mongodb vali hogi
 //hm logo ko check krna pdega that project exist or not

 if(!Uservalues.includes(newRole)){
    throw new ApiError(400,"This role does not exist")
 }
 const project=await Project.findById(projectId)
if(!project){
    throw new ApiError(404,"Project does not exist");

}
const projectmember=await ProjectMember.findOne({
    project:new mongoose.Types.ObjectId(projectId),
    user:new mongoose.Types.ObjectId(userId)
})

if(!projectmember){
    throw new ApiError(404,"User does not exist");
}

const newrole=await ProjectMember.findByIdAndUpdate(
    projectmember._id,
    {
        $set:{
            role:newRole
        }
    }
,
{new:true}
)
// i want to update the role in ui to h mujhe newrole bhejna pdega
return res.status(200)
.json(new Apiresponse(200,newrole,"Successfully updated the role"))
})

const ProjectMembersList=asynchandler(async(req,res)=>{

})
const DeleteMemberFromProject=asynchandler(async(req,res)=>{
    const {projectId,userId}=req.params

 const projectmember=   await ProjectMember.findOne({
        project:projectId,
        user:userId
    })
    if(!projectmember){
        throw new ApiError(404,"This member does not exist");
    }
  await ProjectMember.findByIdAndDelete(projectmember._id)

  return res.status(200)
  .json(new Apiresponse(200,"Successfully deleted the member"))

})

export {GetProjects,DeleteProject,GetProjectById,DeleteMemberFromProject,UpdateMemberRole,ProjectDetails,CreateProject,UpdateProject,AddmemberToProject};
