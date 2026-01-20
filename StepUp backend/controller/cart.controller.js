import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";

export async function addtoCart(req,res){

    //got user id from jwt signing 
    const userId = req.user.id;

    //fetching product id and quantity from front 
    const {productId,quantity} = req.body
    if(!productId || quantity<1){
        return res.status(400).json({message:"Invalid Product Or Quantity"})
    }


    //checking if a product with the id exist in db
    const product = await Product.findById(productId)
    if(!product){
        res.status(404).json({message:"Product Not Found"})
    }


    //checking if user having existing cart
    let cart = await Cart.findOne({user:userId})

    //if not create one
    if(!cart){
        cart = await Cart.create({
            user:userId,
            items:[{product:productId,quantity}]
        })
    }else{
        //if already exist increase quantity
        const itemIndex = cart.items.findIndex(
            item => item.product.toString()===productId
        )

        if(itemIndex > -1){
            cart.items[itemIndex].quantity += quantity;
        }else{
            cart.items.push({ product: productId, quantity });
        }

        await cart.save()
    }

     res.status(200).json(cart);
}






//get cart
export async function getCart(req,res){
    const cart = await Cart.findOne({user:req.user.id})
    .populate("items.product")

    if(!cart){
        res.status(200).json({items:[]});
    }

    res.status(200).json(cart)
}







//update cart
export async function updateCartItem(req, res) {
  const { productId } = req.params;
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    return res.status(404).json({ message: "Cart not found" });
  }

  const item = cart.items.find(
    item => item.product.toString() === productId
  );

  if (!item) {
    return res.status(404).json({ message: "Item not in cart" });
  }

  if (quantity <= 0) {
    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  res.status(200).json(cart);
}







//remove items
export async function removeFromCart(req, res) {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    return res.status(404).json({ message: "Cart not found" });
  }

  cart.items = cart.items.filter(
    item => item.product.toString() !== productId
  );

  await cart.save();
  res.status(200).json(cart);
}









//clear cart
export async function clearCart(req, res) {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    return res.status(404).json({ message: "Cart not found" });
  }

  cart.items = [];
  await cart.save();

  res.status(200).json({ message: "Cart cleared" });
}
