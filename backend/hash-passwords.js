const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'abel_portfolio',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

async function hashPasswords() {
  try {
    const [users] = await promisePool.query('SELECT id, password FROM users');
    
    for (const user of users) {
      // Only hash if password is not already hashed (not starting with $2a$)
      if (!user.password.startsWith('$2a$')) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password, salt);
        await promisePool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, user.id]);
        console.log(`Hashed password for user ID: ${user.id}`);
      }
    }
    
    console.log('All passwords hashed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

hashPasswords();
