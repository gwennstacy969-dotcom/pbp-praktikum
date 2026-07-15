const db = require('../config/db');

const getAllProducts = async (req, res) => {
    try {
        const query = `
            SELECT p.id, p.name, p.price, p.stock, p.category_id, p.image_url, c.name AS category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
        `;
        const [products] = await db.execute(query);
        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while fetching products' });
    }
};

const createProduct = async (req, res) => {
    try {
        const { name, price, stock, category_id, image_url } = req.body;
        
        if (!name || !price || !category_id) {
            return res.status(400).json({ message: 'Name, price, and category_id are required' });
        }

        const productStock = stock || 0;

        const [result] = await db.execute(
            'INSERT INTO products (name, price, stock, category_id, image_url) VALUES (?, ?, ?, ?, ?)',
            [name, price, productStock, category_id, image_url || null]
        );

        res.status(201).json({
            message: 'Product created successfully',
            product: {
                id: result.insertId,
                name,
                price,
                stock: productStock,
                category_id,
                image_url
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while creating product' });
    }
};

module.exports = {
    getAllProducts,
    createProduct
};

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, price, stock, category_id, image_url } = req.body;

        if (!name || !price || !category_id) {
            return res.status(400).json({ message: 'Name, price, and category_id are required' });
        }

        const productStock = stock || 0;

        const [result] = await db.execute(
            'UPDATE products SET name = ?, price = ?, stock = ?, category_id = ?, image_url = ? WHERE id = ?',
            [name, price, productStock, category_id, image_url || null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while updating product' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute('DELETE FROM products WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while deleting product' });
    }
};

module.exports = {
    getAllProducts,
    createProduct,
    updateProduct,
    deleteProduct
};
