import Mailgen from "mailgen";
import nodemailer from "nodemailer"
import dotenv from "dotenv"
import { ApiError } from "./api-error.js";
dotenv.config({

    path:"./.env"
})
// create a function for sending an email
const transporter=nodemailer.createTransport({
    host:"smtp.gmail.com"  ,
    port:587 ,
    secure:false   ,
    auth:{
        user:process.env.GMAIL_USER,
        pass:process.env.GMAIL_APP_PASSWORD

    }
})

const sendemail=async function(options){
    // we have to confgure the mailgen 
//mailgen ko kuch branding chaiye hoti hai
const mailGenerator=new Mailgen({
    theme:'default',
    product:{
        name:'Task Manager',
        link:'http://localhost:PORT'
    }
})
//Generating two mails one of HTML type second plainteext
const emailText=mailGenerator.generatePlaintext(options.mailgencontent)//i think
//joh bhi usekrega mailgelcontent provide krega options mai
const emailHtml=mailGenerator.generate(options.mailgencontent)


//nodemailer
/*const transporter=nodemailer.createTransport({
host:process.env.MAILTRAP_SMTP_HOST,
port:process.env.MAILTRAP_SMTP_PORT,
auth:{
    user:process.env.MAILTRAP_SMTP_USER,
    pass:process.env.MAILTRAP_SMTP_PASS,
}})*/

//Once you have a transporter, send an email by calling transporter.sendMail(message[, callback]).
const mail={
    from:`"Task Manager"<&{process.env.GMAIL_USER}`,
    to:options.email,
    subject:options.subject,
    text:emailText,
    html:emailHtml}
    
    try{
        await transporter.sendMail(mail)
        console.log("MESSAGE SEND SUCCESSFULLY")
    }
   catch(err){
    console.log(`error:${err}||Something went wrong`)
    throw new ApiError(500,"Something went wrong while sending the emaiil")
   }
};
//👉 catch in try...catch does NOT take a callback function
//That syntax is for Promise .catch(), NOT for try-catch.
const userverificationemailgen=(username,verificationurl)=>{//why we used a function here
    //becuase tum ek user ke liye toh bna nhi rhe ho tumhe bhut saare user chaiye toh ukse liye you have to accept a username
    
   return{
    body:{
      name:username,
      intro:"Welcome to our App!. we are happy to have you on our platform",
      action:[
         {instructions:"To get started with our platform , Please verify ",
         button:{
            color:'#22BC66',
            text:'Confirm your Account',
            link:verificationurl,
         }
        }
        ],
      outro:'Need help, or have question just reply to this email,we are here to help you'
    }
}
};

const forgetpasswordemailgen=(username,forgetpasswordurl)=>{
return {
body:{
    name:username,
    intro:"We got an request to reset the password",
    action:[
       { instructions:"To change your password please click",
        button:{
            color:'#22BC66',
            text:"Reset password",
            link:forgetpasswordurl,
        },
    },
    ],
    outro:"need help , just drop your query on this email"
}

}


}
const MemberaddEmail=(username,projectname,role)=>{
    return {
        body:{
            name:username,
            intro:`You are added to the project name${projectname} by the admin Your role in the project is ${role}`,
           outro:"need help just drop an email"
        }
    }
    
    
}



export {userverificationemailgen,forgetpasswordemailgen,sendemail,MemberaddEmail}