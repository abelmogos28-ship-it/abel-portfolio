const mysql = require('mysql2');
require('dotenv').config();

console.log('Testing MySQL connection...');
console.log('Host:', process.env.DB_HOST);
console.log('User:', process.env.DB_USER);
console.log('Database:', process.env.DB_NAME);

// Create connection without specifying database first
const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

connection.connect((err) => {
  if (err) {
    console.error('ERROR: Cannot connect to MySQL');
    console.error('Error details:', err.message);
    console.log('\\nPossible solutions:');
    console.log('1. Make sure MySQL is installed');
    console.log('2. Make sure MySQL service is running');
    console.log('3. Check your password in .env file');
    console.log('4. Run MySQL Workbench to verify connection');
    process.exit(1);
  } else {
    console.log('SUCCESS: Connected to MySQL server!');
    
    // Create database if it doesn't exist
    connection.query('CREATE DATABASE IF NOT EXISTS ' + process.env.DB_NAME, (err, result) => {
      if (err) {
        console.error('Error creating database:', err.message);
      } else {
        console.log('Database created or already exists');
      }
      connection.end();
    });
  }
});
