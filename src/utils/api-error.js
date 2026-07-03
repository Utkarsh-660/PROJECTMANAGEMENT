//we will extend the Error class provided by 
//nodejs

class ApiError extends Error{
    constructor(
        statusCode,
        message="Something went wrong",
        errors=[],//we will push all the errors in this
        stack=""
    ){
        super(message)//it will call Error class construcotr and set the message
        this.statusCode=statusCode;
        this.data=null;
        this.message=message;
        this.success=false
        this.errors=errors
        if(stack){
            this.stack=stack
        }
        else{
            Error.captureStackTrace(this,this.constructor)
            //captureStackTrace take two arguments this and this,.constructor
            //in which this means add stack to the current error object 
            // this.constructor aur koi bhi cheez mtlb itte part ko chupa do to avoid unecessary lines
            
        }
    }
}
export {ApiError};