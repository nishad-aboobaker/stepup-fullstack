import User from "../models/user.model.js";

export async function createDefaultAdmin(){
    const adminExist = await User.findOne({role:"admin"})

    if(adminExist){  
        console.log("Admin Already Exists");
        return
    }
    await User.create({
        name:process.env.ADMIN_NAME,
        email:process.env.ADMIN_EMAIL,
        password:process.env.ADMIN_PASSWORD,
        role:"admin"
    })
    console.log("Default Admin Created");
    
} 