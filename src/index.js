import dotenv from "dotenv"
import app from "./app.js"
import { DBconnect } from "./db/db.js";
/**
 * max time env file same directory mai hoti but if somewhere else
 * so
 *  we have to rovide the path 
  provide that by .config which takes an object



 */

  dotenv.config({
    path:"./.env"
  });
// i only want to listen once it connected to db
// so connectdb lao

const port=process.env.PORT || 3000

app.listen(port,()=>{
  console.log("listening at the port ",port);
})

DBconnect()
.then(()=>
app.listen(port,()=>{
  console.log("listening at the port ",port);
})

)
.catch((err)=>{
console.log("MongoDB error",err);
process.exit(1);
})

