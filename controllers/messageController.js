import Message from "../models/messageModel.js";
import User from "../models/userModel.js";
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";

export const getUserForSidebar = async(req,res) =>{
    try {
        // passed from middleware
        const userId = req.user._id

        const filteredUser = await User.find({_id:{$ne:userId}}).select("-password")

        // to count the number of unseen msgs
        const unseenMsg = {}

        const promises =  filteredUser.map(async(user)=>{
            const messages = await Message.find({senderId:user._id, recieverId:userId, seen:false})
            if(messages.length>0){
                unseenMsg[user._id] = messages.length
            }
        })
        await Promise.all(promises)
        res.json({success:true, users:filteredUser, unseenMsg})
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}

export const getMessages = async(req,res)=>{
    try {
        const {id:selectedUser} = req.params
        const myId = req.user._id
        const messages = await Message.find({
            $or:[
                {senderId:myId, recieverId:selectedUser},
                {senderId:selectedUser, recieverId:myId},
            ]
        })
        await Message.updateMany({senderId:selectedUser, recieverId:myId},{seen:true})
        res.json({success:true, messages})
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}

export const markMessagesSeen = async(req,res)=>{
    try {
        const id = req.params
        await Message.findByIdAndUpdate(id,{seen:true})
        res.json({success:true})
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}

export const sendMessage = async(req, res)=>{
    console.log("Send Message");
    
    try {
        const {text,image} = req.body
        const recieverId = req.params.id
        const senderId = req.user._id
        
        let imgUrl 
        if(image){
            const uploadResponse = await cloudinary.uploader.upload(image)
            imgUrl = uploadResponse.secure_url
        }
        const newMessage = await Message.create({recieverId, senderId, text, image:imgUrl})
        const reciverSocketId = userSocketMap[recieverId]
        if(reciverSocketId){
            io.to(reciverSocketId).emit("newMessage", newMessage)
        }
        res.json({success:true, newMessage})
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}