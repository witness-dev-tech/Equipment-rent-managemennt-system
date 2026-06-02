class User {
  // Find a specific user by their unique username (useful for login/auth)
  static async findByUsername(db, username) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE username = ?', 
      [username]
    );
    return rows[0] || null;
  }

  // Find a specific user by their auto-incremented integer ID
  static async findById(db, id) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE id = ?', 
      [id]
    );
    return rows[0] || null;
  }

  // Create/Register a new user record
  static async create(db, userData) {
    const { username, password } = userData; // Make sure password is already hashed (e.g., using bcrypt) before passing it here
    
    const sql = `
      INSERT INTO users (username, password)
      VALUES (?, ?)
    `;
    
    const [result] = await db.query(sql, [username, password]);
    
    return { id: result.insertId, username };
  }
}

module.exports = User;