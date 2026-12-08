import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    name:String,
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true
    },
    password:String,
    role:String,
    permissions: {
        type:[String],
        default:[]
    }
})

const userModel = mongoose.models.user || mongoose.model('user',userSchema);

export default userModel;
