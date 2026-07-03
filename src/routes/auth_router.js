import { Router } from "express";
import { ChangePassword, registeruser } from "../controllers/auth.contollers.js";
import { validate } from "../middleware/validator.middleware.js";
import { LoginValidator, userRegisterValidator } from "../validators/index.js";
import { login,LogOut,CurrentUser} from "../controllers/auth.contollers.js";
import {JWTverify} from "../middleware/auth.middleware.js"

const router=Router()
router.route("/register").post(userRegisterValidator(),validate,registeruser);// i have not
router.route("/login").post(LoginValidator(),validate,login);
router.route("/logout").post(JWTverify,LogOut);
router.route("/CurrentUser").get(JWTverify,CurrentUser);
router.route("/Change-Password").post(JWTverify,ChangePassword);
export default   router;


