import { Router } from "express";
import { ChangePassword, forgotPasswordRequest, refreshAccessToken, registeruser, VerifyEmail,resetPassword, resendEmailVerification } from "../controllers/auth.contollers.js";
import { validate } from "../middleware/validator.middleware.js";
import { ForgotPasswordValidator, LoginValidator, UserChangePasswordValidator, userRegisterValidator,UserResetForgotPasswordValidator } from "../validators/index.js";
import { login,LogOut,CurrentUser} from "../controllers/auth.contollers.js";
import {JWTverify} from "../middleware/auth.middleware.js"
import upload from "../middleware/multer.middleware.js";
const router=Router()
//unsecured routes

router.route("/register").post(upload.single("avatar"),userRegisterValidator(),validate,registeruser);// i have not working checked
router.route("/login").post(LoginValidator(),validate,login);//working checkec
router.route("/verify-email/:VerificationToken").get(VerifyEmail);
router.route("/refresh-token").post(refreshAccessToken)//working
router.route("/forgot-password").post(ForgotPasswordValidator(),validate,forgotPasswordRequest)//working
router
.route("/reset-password/:resetToken").post(UserResetForgotPasswordValidator(),validate,resetPassword)//working

router.route("/logout").post(JWTverify,LogOut);//working
router.route("/CurrentUser").get(JWTverify,CurrentUser);//working
router.route("/Change-Password").post(JWTverify,UserChangePasswordValidator(),validate,ChangePassword);//working
router.
route("/resend-email-verification")
.post(JWTverify,resendEmailVerification)
export default   router;


