import 'dotenv/config';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import mongoose from 'mongoose';

import connectDB from '../config/mongodb.js';

await connectDB();

const existingAdmin = await User.findOne({
    role:"admin"
});

if(existingAdmin){
    console.log('Admin already exists.');
    await mongoose.disconnect();
    process.exit(0); // script ko successfully stop kar dega..
}

const name = process.env.OWNER_NAME;
const email = process.env.OWNER_EMAIL;
const password = process.env.OWNER_PASSWORD;

if(!name || !email || !password){
    throw new Error("Owner details are missing in .env file.");
}

const hashedPassword = await bcrypt.hash(password,10);

const ownerAdmin = new User({
    name,
    email:email.trim().toLowerCase(),
    password:hashedPassword,
    role:'admin',
    permissions:[]
});

await ownerAdmin.save();
console.log("Owner Admin created successfully.");
await mongoose.disconnect();



