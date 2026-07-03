const asynchandler=(requesthandler)=>{
    return (req,res,next)=>{
        Promise.resolve(requesthandler(req,res,next))
        .catch((err)=>next(err))
        /*
        next(err) is given by the express inbuilt error handler
        Express then sends it to global error middleware
        
        */

    }
}
export {asynchandler}