import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Uzzi@2725",
  database: process.env.DB_NAME || "todo_db",
  waitForConnections: true,
  connectionLimit: 10
});

export default pool;
