import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        brand:{
            type:String,
            required:true
        },
        category:{
            type:String,
            required:true,
            lowercase:true
        },
        description:{
            type:String,
            required:true,
        },
        rating:{
            type:Number,
            min:0,
            max:5,
            default:0
        },
        price:{
            type:Number,
            required:true,
            min:0
        },
        stock:{
            type:Number,
            required:true,
            min:0
        },
        thumbnail:{
            type:String,
            required:true
        }
    },
    {timestamps:true}
)

export default mongoose.model("Product",productSchema);