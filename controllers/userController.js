import { generateToken } from "../lib/utils.js"
import User from "../models/userModel.js"
import bcrypt from 'bcryptjs'
import cloudinary from "../lib/cloudinary.js"


// signup
export const signup = async(req, res)=>{
    try {
        const {email, fullName, password, bio} = req.body
        console.log({email,fullName,password,bio});
        
        if(!email || !fullName || !password || !bio){
            res.json({success:false, message:"Missing Details"})
        }

        const user = await User.findOne({email})
        if(user){
            res.json({success:false, message:"Account Alredy Created! Please Login the Account"})
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)

        const newUser = await User.create({email, fullName, password:hashedPassword, bio})

        const token = generateToken(newUser._id)
        res.json({success:true,userDetails:newUser, token, message:"Account Created Succefully"})
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}


// login

export const login = async(req,res)=>{
    try {
        const {email, password} = req.body
        if(!email, !password){
            res.json({success:false, message:"Missing Details"})
        }
        const user = await User.findOne({email})
        if(!user){
            res.json({success:false, message:"You don't have any Account"})
        }
        const isPassword = await bcrypt.compare(password, user.password)
        if(!isPassword){
            res.json({success:false, message:"Invalid Crendentials"})
            
        }
        const token = generateToken(user._id)
        res.json({success:true,userDetails:user, token, message:"Login Succefully"})
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
} 

// check the user authenticated or not
export const checkAuth = async(req,res)=>{
    console.log(req);
    
    res.json({success:true, user:req.user})
}


// update

export const updateUserProfile = async(req,res)=>{
    try {
        console.log("Inside updte profile");
        
        const {profilePic, bio, fullName} = req.body
        const userId = req.user._id
        let updatedUser
        console.log(userId);
        
        if(!profilePic){
            updatedUser = await User.findByIdAndUpdate(userId,{bio,fullName},{new:true})
        }else{
            const upload = await cloudinary.uploader.upload(profilePic)
            updatedUser = await User.findByIdAndUpdate(userId, {profilePic:upload.secure_url, bio, fullName},{new:true})
        }
        console.log({success:true,userDetails:updatedUser});
        
        res.json({success:true,userDetails:updatedUser})

    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
} 


// delete