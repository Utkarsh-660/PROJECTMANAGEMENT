import { body } from "express-validator";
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
    .trim()
    .notEmpty()
    .withMessage("Password field is empty")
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
export {userRegisterValidator,LoginValidator}