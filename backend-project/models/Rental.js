class Rental {
  // Find a rental by its explicit string ID
  static async findById(db, rentalId) {
    const sql = `
      SELECT r.*, 
             c.client_id, c.first_name, c.last_name,
             e.equipment_id, e.equipment_name
      FROM rentals r
      JOIN clients c ON r.client_table_id = c.id
      JOIN equipment e ON r.equipment_table_id = e.id
      WHERE r.rental_id = ?
    `;
    const [rows] = await db.query(sql, [rentalId]);
    return rows[0] || null;
  }

  // Fetch all rentals with basic related information attached via SQL JOIN
  static async findAll(db) {
    const sql = `
      SELECT r.*, 
             c.first_name, c.last_name, 
             e.equipment_name, e.brand
      FROM rentals r
      JOIN clients c ON r.client_table_id = c.id
      JOIN equipment e ON r.equipment_table_id = e.id
    `;
    const [rows] = await db.query(sql);
    return rows;
  }

  // Create a new rental record
  static async create(db, rentalData) {
    // Gracefully handle both camelCase (JSON style) and snake_case (Database style) incoming data keys
    const rentalId = rentalData.rentalId || rentalData.rental_id;
    const startDate = rentalData.startDate || rentalData.start_date;
    const endDate = rentalData.endDate || rentalData.end_date;
    const totalCost = rentalData.totalCost !== undefined ? rentalData.totalCost : rentalData.total_cost;
    const depositPaid = rentalData.depositPaid !== undefined ? rentalData.depositPaid : rentalData.deposit_paid;
    const status = rentalData.status || 'Active';
    
    // Safely extract foreign keys matching your React form layout
    const clientTableId = rentalData.clientTableId || rentalData.client_table_id;
    const equipmentTableId = rentalData.equipmentTableId || rentalData.equipment_table_id;
    
    const sql = `
      INSERT INTO rentals (
        rental_id, start_date, end_date, total_cost, 
        deposit_paid, status, client_table_id, equipment_table_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.query(sql, [
      rentalId, 
      startDate, 
      endDate, 
      totalCost, 
      depositPaid, 
      status, 
      clientTableId,    // Resolves column 'client_table_id' cannot be null
      equipmentTableId  // Resolves column 'equipment_table_id' cannot be null
    ]);
    
    return { id: result.insertId, ...rentalData };
  }
}

module.exports = Rental;