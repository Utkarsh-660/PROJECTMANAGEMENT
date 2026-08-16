import multer from "multer";
import { ApiError } from "../utils/api-error.js";
/*const storage =multer.diskStorage({
    destination:function(req,file,cb){
        cb(null,"./public/images")
    },
    filename:function(req,file,cb){
        cb(null,`${Date.now()}-${file.originalname}`)
    }
})
*/
const storage=multer.memoryStorage()
const fileFilter=(req,file,cb)=>{
    const allowedTypes=["image/jpeg","image/png","application/pdf","image/webp"]
if(allowedTypes.includes(file.mimetype)){
    cb(null,true)
}
else{
    cb(new ApiError(400,"Only iamges and Pds are allowed"),false)
}
}
const upload=multer({
    storage:storage,
    limits:{
       fileSize: 1*1000*1000
},
fileFilter
})
console.log("HEllo");
export default upload;
//then uplod the storgae

/**
 There are two options available, destination and filename. They are both functions that determine where the file should be stored.

destination is used to determine within which folder the uploaded files should be stored. This can also be given as a string (e.g. '/tmp/uploads'). If no destination is given, the operating system's default directory for temporary files is used.

Note: You are responsible for creating the directory when providing destination as a function. When passing a string, multer will make sure that the directory is created for you.

filename is used to determine what the file should be named inside the folder. If no filename is given, each file will be given a random name that doesn't include any file extension.
 */