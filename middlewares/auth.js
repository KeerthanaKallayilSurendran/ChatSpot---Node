import jwt from 'jsonwebtoken'
import User from '../models/userModel.js'

export const  protectRoutes = async(req,res,next)=>{
    try {
        const token = req.headers.token
        const decode = jwt.verify(token, process.env.JWT_SECRET )
        const user = await User.findById(decode.userId).select("-password")
        if(!user) res.json({success:false, message:"User not Found"})
        req.user = user
        next()
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}