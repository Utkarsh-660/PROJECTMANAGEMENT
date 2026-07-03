import mongoose from "mongoose";
import dotenv from "dotenv"
dotenv.config();
export const DBconnect=async()=>{
    try {
        await mongoose.connect(process.env.MONGO_URL)//kyuki connect hone mai toda time lgta hai tbhi await
        console.log(" *  Successfully connected to MONGODB")
    } catch (error) {
        console.log(" X DATABASE CONNECTION FAILED",error)
        process.exit(1);
    }
}