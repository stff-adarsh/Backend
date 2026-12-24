import { asynchandler } from "../utils/asynchandler.js";
import {ApiError} from "../utils/ApiError.js";
import {User} from "../models/user.model.js";
import { uploadCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const registerUser= asynchandler(async(req,res) => {
    // get user details from frontend
    //validation - not empty
    //check if user already exists - username , email
    //check for images , check for avatar
    //upload them to cloudinary , avatar
    //create user object , create entry in db
    //remove password and refresh token from response
    //check for user creation
    //return response

    const {fullname,username,email,password} = req.body;
    if(fullname==="" || username==="" || email==="" || password===""){
        throw new ApiError(400,"All fields are required")
    }

    const UserExisted = await User.findOne ({
        $or : [{username},{email}]
    })

    if(UserExisted){
        throw new ApiError(409,"User with username and email already existed")
    }

    const avatarLocalPath = req.files?.avatar[0]?.path;
    const CoverImageLocalPath = req.files?.coverimage[0]?.path;

    if(!avatarLocalPath){
        throw new ApiError(400,"avatar image is required")
    }

    const avatar= await uploadCloudinary(avatarLocalPath)
    const Cover= await uploadCloudinary(CoverImageLocalPath)

    const user = await User.create({
        fullname,
        avatar : avatar.url,
        Cover: Cover?.url || "",
        email,
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshtoken"
    )

    if(!createdUser){
        throw new ApiError(500,"something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser , "User registered Successfully")
    );


})

export {registerUser}