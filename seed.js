require('dotenv').config();
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function seedAdmin() {
    try {
        const db = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'mokapos_db'
        });

        // Cek apakah admin sudah ada
        const [existing] = await db.execute("SELECT * FROM users WHERE username = 'admin'");
        if (existing.length > 0) {
            console.log("Akun admin sudah ada di database!");
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash('admin123', 10);
        await db.execute(
            "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
            ['admin', hashedPassword, 'admin']
        );

        console.log("Berhasil membuat akun admin default!");
        console.log("Username: admin");
        console.log("Password: admin123");
        
        await db.end();
        process.exit(0);
    } catch (error) {
        console.error("Gagal melakukan seeding admin:", error);
        process.exit(1);
    }
}

seedAdmin();
