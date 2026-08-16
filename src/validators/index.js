import { body } from "express-validator";
import { AvailableTask, Uservalues } from "../utils/constants.js";
const userRegisterValidator=()=>{
return[
    body('email')
    .isEmail()
    .trim()
    .notEmpty()//agr empty hai toh withMessage kro
    .withMessage("Email is required"),

    body('username')
    .trim()
    .notEmpty()
    .withMessage("Username is Empty")
    ,
    body('password')
    .exists()
    .withMessage("Password is required")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Password field is empty")
    .trim()
    .isLength({min:8})//agr nhi hai toh withmessage
    .withMessage("Less than 8 characters")
   
]
}

const LoginValidator=()=>{
    return[
body("email")
.isEmail()
.withMessage("Email is invalid")
.trim()
.notEmpty()
.withMessage("Email field is Empty")
,
//password
body("password")
.trim()
.notEmpty()
.withMessage("Password is required")
.isLength({min:8})
.withMessage("Password must be of 8 characters"),

body("username")
.trim()
.notEmpty()
.withMessage("Username cannot be empty")
    ]
}
const CreateProjectValidator=()=>{
    return[
    body("name")
    .trim()
    .notEmpty()
    .withMessage("Name field is empty!")
     ,
    body("description")
    .trim()
    .notEmpty()
    .withMessage("Description field is empty!")
 




    ]
}
const UserChangePasswordValidator=()=>{
    return[
    body("oldPassword")
    .notEmpty()
    .withMessage("Field is Empty"),
    
    body("newPassword")
    .notEmpty()
    .withMessage("NEw password field i sempty")


    ]
}
const ForgotPasswordValidator=()=>{
    return[
     body("email")
     .notEmpty()
     .withMessage("EMAIL FIELD IS EMPTY")
     .isEmail()
     .withMessage("Email is invalid")
     


    ]
}
const UserResetForgotPasswordValidator=()=>{
    return[
    body("newPassword")
    .notEmpty()
    .withMessage("Password is required")

]}
const AddmemberToProjectValidator=()=>{

    return[
        body("email")
        .isEmail()
        .withMessage("Please enter a valid email")
        .trim()
        .notEmpty()
        .withMessage("Email field is empty"),
        body("role")
        .notEmpty()
        .withMessage("Role field cannot be empty")
        //our role must be from UserVAlues so
        /**
        so when we have to check in an array then we use
        isIn(Pass the array jisme check krna hai)
         */
        .isIn(Uservalues)
        .withMessage("This role is not in the User roles")
        

    ]
}
const CreateTaskValidator=()=>{
    return[
        body("title")
        .notEmpty()
        .withMessage("Title cannot be empty")
        .trim()

    ,
    body("status")
    .optional()
    .isIn(AvailableTask)
    .withMessage("Status is not available")
     
    ,
    body("description")
    .optional()
    .trim()
    ,
    body("assignedTo")
    .optional()
    .isMongoId()
    .withMessage("The id is not a valid ID")



    ]
}

const UpdateTaskValidator=()=>{
    return [
        
        
        body("status")
        .optional()
        .isIn(AvailableTask)
        .withMessage("Status is not available")
        .trim()
        ,
        body("description")
        .optional()
        .trim()
        ,body("assignedTo")
        .optional()
        .isMongoId()
        .withMessage("THe id IS not a valid MongoID")
    ]
}

const CreateSubTaskValidator=()=>{
    return[
        body("title")
        .notEmpty()
        .withMessage("Title section cannot be empty")
        ,
        body("status")
        .notEmpty()
        .isIn(AvailableTask)
        .withMessage("Status is not available")

    ]
}



export {userRegisterValidator,
    LoginValidator,
    UserChangePasswordValidator
    ,UserResetForgotPasswordValidator,
    ForgotPasswordValidator
    ,CreateProjectValidator,
    AddmemberToProjectValidator,
    CreateSubTaskValidator,
CreateTaskValidator,
UpdateTaskValidator}
