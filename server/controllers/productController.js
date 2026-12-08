import Product from '../models/Product.js';


// this is add Product function...>

export const addProduct  = async(req , res )=>{
    const {name,price,stock,category,image,description} = req.body;

    if(!name || !price || !stock || !category || !image || !description){
        return res.json({success:false,message:'Missing Details'})
    }
    try{
        const newProduct = new Product(req.body);
        const savedProduct = await newProduct.save();
        res.json({
            success:true,
            message:"Product added Successfully.",
            product:savedProduct
        })
        console.log('1 product is added.');

    }catch(error){
        res.json({success:false,message:error.message})
    }
}

// this is to get products from the database...>
export const getProduct = async(req,res)=>{
    try {
        const allProducts = await Product.find();
        res.json({
            products:allProducts
        })
        console.log('All Product is fetched.');
    } catch (error) {
        res.json({success:false,message:error.message});
    }
}


// this is to update product details...

export const updateProduct = async(req,res)=>{
    try {
        const {id} = req.params;
        const updatedProduct = await Product.findByIdAndUpdate(id,req.body,{new:true,runValidators:true});

        if(!updatedProduct){
            return res.status(404).json({
                success:false,
                message:"Product not found"
            });
        }
        return res.status(200).json({
            success:true,
            message:"Product updated successfully.",
            product:updatedProduct
        });
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:error.message
        });
    }
};


// this is to delete the product...

export const deleteProduct  = async(req,res) =>{
    try {
        const {id} = req.params;

        const deletedProduct = await Product.findByIdAndDelete(id);
        if(!deletedProduct){
            return res.status(404).json({
                success:false,
                message:"Product not found."
            });
        }
        return res.status(200).json({
            success:true,
            message:"Product is deleted successfully."
        })
    } catch (error) {
            return res.status(500).json({
                success:false,
                message:error.message
            });
    }
};

