import { Router } from "express";
import { JWTverify,validateProjectPermission } from "../middleware/auth.middleware.js";
import { CreateProject,
    UpdateMemberRole,
UpdateProject,
AddmemberToProject,
DeleteMemberFromProject,
DeleteProject,
GetProjectById,
GetProjects,
ProjectDetails} from "../controllers/project.controllers.js";
import { AddmemberToProjectValidator, CreateProjectValidator } from "../validators/index.js";
import { validate } from "../middleware/validator.middleware.js";
import { UserRoleEnum } from "../utils/constants.js";
const router=Router()
router.use(JWTverify)
router.
route("/")
.get(GetProjects)
.post(
CreateProjectValidator(),
validate,
CreateProject
)


router.route("/:projectId")
.get(validateProjectPermission(),
    GetProjectById
)
.put(validateProjectPermission([UserRoleEnum.ADMIN]),

    UpdateProject
)
.delete(validateProjectPermission([UserRoleEnum.ADMIN]),
    DeleteProject
)
//ab member vali kahani
//member ko add krne ke liye userid nhi chaiye
router.route("/:projectId/members")
.get(ProjectDetails)
.post(validateProjectPermission([UserRoleEnum.ADMIN]),AddmemberToProjectValidator(),
validate,
AddmemberToProject)

router.route("/:projectId/members/:userId")
.put(validateProjectPermission([UserRoleEnum.ADMIN]),AddmemberToProjectValidator(),
validate,
UpdateMemberRole)
.delete(validateProjectPermission([UserRoleEnum.ADMIN]),DeleteMemberFromProject)

export default router