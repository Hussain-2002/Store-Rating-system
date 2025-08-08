const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function setupMySQLDatabase() {
  const connectionString = process.env.CUSTOM_DATABASE_URL;
  
  if (!connectionString) {
    console.error('❌ CUSTOM_DATABASE_URL environment variable not set');
    console.log('Please set your MySQL connection string in the Secrets tab');
    process.exit(1);
  }

  try {
    console.log('🔗 Connecting to MySQL database...');
    const connection = await mysql.createConnection(connectionString);
    
    console.log('✅ Connected successfully!');
    
    // Create tables (basic structure)
    console.log('📝 Creating tables...');
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        address TEXT NOT NULL,
        role ENUM('admin', 'user', 'store_owner') NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS stores (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        address TEXT NOT NULL,
        owner_id VARCHAR(255),
        average_rating DECIMAL(3,2) DEFAULT 0.00,
        total_ratings INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users(id)
      )
    `);
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS ratings (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        store_id VARCHAR(255) NOT NULL,
        rating INT NOT NULL,
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_store (user_id, store_id)
      )
    `);
    
    console.log('✅ Tables created successfully!');
    
    // Create sample data
    console.log('📊 Creating sample data...');
    
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    
    // Sample users
    const users = [
      {
        id: 'admin-001',
        name: 'System Administrator',
        email: 'admin@storerate.com',
        password: hashedPassword,
        address: '123 Admin Street, Admin City, AC 12345',
        role: 'admin'
      },
      {
        id: 'user-001',
        name: 'John Doe',
        email: 'john@example.com',
        password: hashedPassword,
        address: '456 User Avenue, User City, UC 67890',
        role: 'user'
      },
      {
        id: 'owner-001',
        name: 'Mike Store Owner',
        email: 'mike@storeowner.com',
        password: hashedPassword,
        address: '789 Owner Boulevard, Owner City, OC 54321',
        role: 'store_owner'
      }
    ];
    
    for (const user of users) {
      await connection.execute(
        `INSERT IGNORE INTO users (id, name, email, password, address, role) VALUES (?, ?, ?, ?, ?, ?)`,
        [user.id, user.name, user.email, user.password, user.address, user.role]
      );
    }
    
    // Sample stores
    const stores = [
      {
        id: 'store-001',
        name: 'Downtown Coffee Shop',
        email: 'info@downtowncoffee.com',
        password: hashedPassword,
        address: '123 Main Street, Downtown, DC 12345',
        owner_id: 'owner-001'
      },
      {
        id: 'store-002',
        name: 'Fresh Market Grocery',
        email: 'contact@freshmarket.com',
        password: hashedPassword,
        address: '456 Market Street, Market District, MD 67890',
        owner_id: null
      }
    ];
    
    for (const store of stores) {
      await connection.execute(
        `INSERT IGNORE INTO stores (id, name, email, password, address, owner_id) VALUES (?, ?, ?, ?, ?, ?)`,
        [store.id, store.name, store.email, store.password, store.address, store.owner_id]
      );
    }
    
    // Sample ratings
    await connection.execute(
      `INSERT IGNORE INTO ratings (id, user_id, store_id, rating) VALUES 
       ('rating-001', 'user-001', 'store-001', 5),
       ('rating-002', 'user-001', 'store-002', 4)`
    );
    
    console.log('✅ Sample data created successfully!');
    console.log('\n🎉 MySQL database setup complete!');
    console.log('\nTest accounts:');
    console.log('- Admin: admin@storerate.com / Admin123!');
    console.log('- User: john@example.com / Admin123!');
    console.log('- Store Owner: mike@storeowner.com / Admin123!');
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

// Run the setup
setupMySQLDatabase();