import Mailgen from "mailgen";
import nodemailer from "nodemailer"
import dotenv from "dotenv"
dotenv.config({

    path:"./.env"
})
// create a function for sending an email

const sendemail=async function(options){
    // we have to confgure the mailgen 
//mailgen ko kuch branding chaiye hoti hai
const mailGenerator=new Mailgen({
    theme:'default',
    product:{
        name:'Task Manager',
        link:'https://TaskManager.com'
    }
})
//Generating two mails one of HTML type second plainteext
const emailText=mailGenerator.generatePlaintext(options.mailgencontent)//i think
//joh bhi usekrega mailgelcontent provide krega options mai
const emailHtml=mailGenerator.generate(options.mailgencontent)

//nodemailer
const transporter=nodemailer.createTransport({
host:process.env.MAILTRAP_SMTP_HOST,
port:process.env.MAILTRAP_SMTP_PORT,
auth:{
    user:process.env.MAILTRAP_SMTP_USER,
    pass:process.env.MAILTRAP_SMTP_PASS,
}})
//Once you have a transporter, send an email by calling transporter.sendMail(message[, callback]).
const mail={
    from:"mail.taskmanager@exmaple.com",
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
      actions:{
         instructions:"To get started with our platform , Please verify ",
         button:{
            color:'#22BC66',
            text:'Confirm your Account',
            link:verificationurl,
         }
      },
      outro:'Need help, or have question just reply to this email,we are here to help you'
    }
}
};

const forgetpasswordemailgen=(username,forgetpasswordurl)=>{
return {
body:{
    name:username,
    intro:"We got an request to reset the passworc",
    action:{
        instructions:"To change your password please click",
        button:{
            color:'#22BC66',
            text:"Reset password",
            link:forgotpasswordurl,
        }
    },
    outro:"need help , just drop your query on this email"
}

}


}
export {userverificationemailgen,forgetpasswordemailgen,sendemail}