const db = require('../config/db');
const fs = require('fs');
const path = require('path');

const checkout = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { total_price, items } = req.body;
        
        if (!total_price || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'total_price and items array are required' });
        }

        // Start transaction
        await connection.beginTransaction();

        // 1. Insert into transactions
        const [transactionResult] = await connection.execute(
            'INSERT INTO transactions (total_price) VALUES (?)',
            [total_price]
        );
        const transactionId = transactionResult.insertId;

        // 2. Loop through items to insert details and update stock
        for (const item of items) {
            const { product_id, quantity, price } = item;
            
            if (!product_id || !quantity || !price) {
                throw new Error('Invalid item data. product_id, quantity, and price are required.');
            }

            // Insert into transaction_details
            await connection.execute(
                'INSERT INTO transaction_details (transaction_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [transactionId, product_id, quantity, price]
            );

            // Update product stock (ensure stock doesn't go below zero if possible, but basic requirement is to reduce it)
            const [updateResult] = await connection.execute(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [quantity, product_id]
            );

            if (updateResult.affectedRows === 0) {
                throw new Error(`Product with ID ${product_id} not found`);
            }
        }

        // Commit transaction
        await connection.commit();

        // -- Generate TXT Receipt --
        try {
            const receiptsDir = path.join(__dirname, '../../receipts');
            if (!fs.existsSync(receiptsDir)) {
                fs.mkdirSync(receiptsDir);
            }

            let receiptContent = `=================================\n`;
            receiptContent += `         MOKAPOS CLONE\n`;
            receiptContent += `=================================\n`;
            receiptContent += `Transaction ID : ${transactionId}\n`;
            receiptContent += `Date           : ${new Date().toLocaleString()}\n`;
            receiptContent += `---------------------------------\n`;
            
            items.forEach(item => {
                const prodName = item.name || `Product ID: ${item.product_id}`;
                receiptContent += `${prodName}\n`;
                receiptContent += `    ${item.quantity} x Rp ${item.price.toLocaleString()} = Rp ${(item.quantity * item.price).toLocaleString()}\n`;
            });
            
            receiptContent += `---------------------------------\n`;
            receiptContent += `TOTAL          : Rp ${total_price.toLocaleString()}\n`;
            receiptContent += `=================================\n`;
            receiptContent += `      THANK YOU FOR SHOPPING!\n`;

            const fileName = `receipt_${transactionId}.txt`;
            fs.writeFileSync(path.join(receiptsDir, fileName), receiptContent);
            console.log(`Receipt saved: ${fileName}`);
        } catch (fileErr) {
            console.error('Failed to create receipt file:', fileErr);
            // We don't throw error here because transaction is already successful
        }

        res.status(201).json({
            message: 'Checkout successful',
            transaction_id: transactionId
        });
    } catch (error) {
        // Rollback transaction in case of error
        await connection.rollback();
        console.error('Checkout error:', error);
        res.status(500).json({ message: error.message || 'Server error during checkout' });
    } finally {
        // Release connection back to the pool
        connection.release();
    }
};

const getInvoice = async (req, res) => {
    try {
        const { id } = req.params;

        // Fetch transaction
        const [transactions] = await db.execute('SELECT * FROM transactions WHERE id = ?', [id]);
        if (transactions.length === 0) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        const transaction = transactions[0];

        // Fetch details
        const query = `
            SELECT td.id, td.product_id, td.quantity, td.price, p.name as product_name
            FROM transaction_details td
            LEFT JOIN products p ON td.product_id = p.id
            WHERE td.transaction_id = ?
        `;
        const [details] = await db.execute(query, [id]);

        res.json({
            invoice_id: transaction.id,
            total_price: transaction.total_price,
            created_at: transaction.created_at,
            items: details
        });
    } catch (error) {
        console.error('Get Invoice error:', error);
        res.status(500).json({ message: 'Server error while fetching invoice' });
    }
};

module.exports = {
    checkout,
    getInvoice
};
