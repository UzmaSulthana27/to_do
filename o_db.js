import mysql from "mysql2/promise";

async function connectDB() {
  try {
    const con = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "Uzzi@2725",
      database: "todo_db"
    });

    console.log("Connected!");

    const createTableQuery = `
      CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) DEFAULT 'General',
  priority ENUM('High','Medium','Low') DEFAULT 'Medium',
  due_date DATE,
  is_done TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

    `;

    const [result] = await con.execute(createTableQuery);

    console.log("Users table created successfully!");
    return con;

  } catch (err) {
    console.error("Error:", err);
  }
}

connectDB();
