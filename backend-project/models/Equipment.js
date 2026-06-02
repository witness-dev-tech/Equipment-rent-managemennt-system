class Equipment {
  // Find a specific piece of equipment by its unique string ID
  static async findById(db, equipmentId) {
    const [rows] = await db.query(
      'SELECT * FROM equipment WHERE equipment_id = ?', 
      [equipmentId]
    );
    return rows[0] || null;
  }

  // Fetch all equipment records
  static async findAll(db) {
    const [rows] = await db.query('SELECT * FROM equipment');
    return rows;
  }

  // Create a new equipment record
  static async create(db, equipmentData) {
    const { equipmentId, equipmentName, brand, condition, dailyRate } = equipmentData;
    
    // Note: `condition` is wrapped in backticks because it is a reserved keyword in MySQL
    const sql = `
      INSERT INTO equipment (equipment_id, equipment_name, brand, \`condition\`, daily_rate)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.query(sql, [
      equipmentId, 
      equipmentName, 
      brand, 
      condition, 
      dailyRate
    ]);
    
    return { id: result.insertId, ...equipmentData };
  }
}

module.exports = Equipment;