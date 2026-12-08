import express from 'express';
import {
    addProduct,
    getProduct,
    updateProduct,
    deleteProduct
} from '../controllers/productController.js';

import adminMiddleware from '../middleware/adminMiddleware.js';

const productRouter = express.Router();

productRouter.post('/', adminMiddleware, addProduct);
productRouter.get('/', getProduct);
productRouter.put('/:id', adminMiddleware, updateProduct);
productRouter.delete('/:id', adminMiddleware, deleteProduct);

export default productRouter;