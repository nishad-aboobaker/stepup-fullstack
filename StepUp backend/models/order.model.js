import mongoose from "mongoose"

const orderItemSchema = new mongoose.Schema(
    {
        product:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Product",
            required:true
        },
        name:{
            type:String,
            required:true
        },
        price:{
            type:Number,
            required:true
        },
        quantity:{
            type:Number,
            required:true
        }
    },
    {_id:false}
)

const orderSchema = new mongoose.Schema(
    {
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true
        },
        items:[orderItemSchema],
        subtotal:{
            type:Number,
            required:true
        },
        paymentMethod:{
            type:String,
            enum:["COD","ONLINE"],
            required:true
        },
        paymentStatus:{
            type:String,
            enum:["pending","failed","success"],
            default:"pending"
        },
        status:{
            type:String,
            enum:["pending","paid","shipped","delivered","cancelled"],
            default:"pending"
        }
    },
    {timestamps:true}
)

export default mongoose.model("Order",orderSchema)