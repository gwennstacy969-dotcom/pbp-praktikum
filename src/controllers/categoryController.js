const db = require('../config/db');

const getAllCategories = async (req, res) => {
    try {
        const [categories] = await db.execute('SELECT * FROM categories');
        res.json(categories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while fetching categories' });
    }
};

const createCategory = async (req, res) => {
    try {
        const { name } = req.body;
        
        if (!name) {
            return res.status(400).json({ message: 'Category name is required' });
        }

        const [result] = await db.execute('INSERT INTO categories (name) VALUES (?)', [name]);

        res.status(201).json({
            message: 'Category created successfully',
            category: {
                id: result.insertId,
                name
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while creating category' });
    }
};

module.exports = {
    getAllCategories,
    createCategory
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Category name is required' });
        }

        const [result] = await db.execute('UPDATE categories SET name = ? WHERE id = ?', [name, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }

        res.json({ message: 'Category updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while updating category' });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute('DELETE FROM categories WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }

        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while deleting category' });
    }
};

module.exports = {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
};
