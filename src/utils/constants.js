// main moto to make this
/*
so hm log ek jgh define krdenge vhi se saare roles
,task access ho jaygege because 
yeh cheezein bhut jgh use hongi


*/
export const UserRoleEnum={
    ADMIN:"admin",
    PROJECT_ADMIN:"project_admin",
    MEMBER:"member",
};
export const Uservalues=Object.values(UserRoleEnum)
export const  TaskStatus={
    TODO:"todo",
    IN_PROGRESS:"in_progress",
    DONE:"Done"
}
export const AvailableTask=Object.values(TaskStatus)
