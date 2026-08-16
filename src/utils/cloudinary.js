import { v2 as cloudinary} from "cloudinary";
import fs from "fs";
import { ApiError } from "./api-error.js";

import { Readable } from "stream";
//confgure cloudinary
cloudinary.config({
    cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET
});


// now we upload an image
/*

This is was when jb file diskstorage mai save ho rhi t.

const uploadOnCloudinary=async(localFilePath)=>{
    console.log(localFilePath)
    try{
    if(!localFilePath){
        return null; }
        console.log(localFilePath)
    const uploaded=await cloudinary.uploader.
    upload(
        localFilePath,{
        // to handle all type
        resource_type:"auto"
        })
      fs.unlinkSync(localFilePath)
    return uploaded;
    }
    // upload ho gya shi se now delete it from the server
  
    catch(error){
        // ki agr uplaod nhi ho paatoi hai toh apne disk se bhi remove kro
        fs.unlinkSync(localFilePath)
        console.log("the error is ",error)
       return null;
    }
}
export {uploadOnCloudinary};
*/
const uploadBufferToCloudinary=(buffer,folder)=>{
    return new Promise((resolve,reject)=>{
        const uploadStream=cloudinary.uploader.upload_stream(
            {folder,
                resource_type:"auto"
            },
            //second is callback
            (error,result)=>{
                if(error){
                    console.log("d")
                   return reject(error)
                
                }
                console.log("Wd")
               return resolve(result)
            }
        )
        Readable.from(buffer).pipe(uploadStream)
    })
}
export default uploadBufferToCloudinary;