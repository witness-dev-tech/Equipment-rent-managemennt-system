class Client {
  // Find a client by their unique string ID
  static async findById(db, clientId) {
    const [rows] = await db.query(
      'SELECT * FROM clients WHERE client_id = ?', 
      [clientId]
    );
    return rows[0] || null;
  }

  // Fetch all clients
  static async findAll(db) {
    const [rows] = await db.query('SELECT * FROM clients');
    return rows;
  }

  // Create a new client record
  static async create(db, clientData) {
    const { clientId, firstName, lastName, companyName, telephone, address, gender } = clientData;
    
    const sql = `
      INSERT INTO clients (client_id, first_name, last_name, company_name, telephone, address, gender)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.query(sql, [
      clientId, 
      firstName, 
      lastName, 
      companyName || null, 
      telephone, 
      address, 
      gender
    ]);
    
    return { id: result.insertId, ...clientData };
  }
}

module.exports = Client;