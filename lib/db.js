import mongoose from "mongoose";

export const connectDb = async()=>{
    try {
        mongoose.connection.on('connected', ()=>console.log("Database is connected"))
        await mongoose.connect(`${process.env.CONNECTIONSTRING}/chat-app`)
    } catch (error) {
        console.log(error);
    }

}