import { ExpressValidator, validationResult } from "express-validator";
import { ApiError } from "../utils/api-error.js";
export const validate=(req,res,next)=>{
const errors=validationResult(req);//errors we got is an array
if(errors.isEmpty()){
    return next()// means go to the next middleware
    //if we wrote only next() then the function continues executing
    //with return fucntion stops immediately
}
let extractederrors=[]
errors.array().map((err)=>{
    //directly error bhi push krte but hme path bhi chaiye aur mes
    //so hm log ek object push kr de rhe
    extractederrors.push({[err.path]:err.msg})
})
console.log(extractederrors)
throw new ApiError(422,"received data is not valid",extractederrors)
};

