import mongoose from "mongoose";

const connectDB = async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    }catch(error){
        console.error("MongoDb connection failed.");
        process.exit(1); // error hone par process ko band karna.
    }
}

export default connectDB;