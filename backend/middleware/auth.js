import jwt from "jsonwebtoken";
import User from "../models/User.js";


const protect=async(req,res,next)=>{
    try{
        const token=req.headers.authorization?.split(" ")[1];
        if(!token)
        {
            return res.status(401).json({
                message:"Authentication Required"
            });
        }

        const decoded=jwt.verify(token.process.env.JWT_SECRET);

        const user=await User.findById(decoded.id).select("-password");
        if(!user)
        {
            return res.status(401).json({
                message:"User Not Found"
            });
        }
        req.user=user;
        next();
    }
    catch(error)
    {
        res.status(401).json({
            message:"Invalid or expired token"
        })
    }
};
export default protect;