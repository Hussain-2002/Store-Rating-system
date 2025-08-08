import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle as drizzlePostgres } from 'drizzle-orm/neon-serverless';
import { drizzle as drizzleMySQL } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import ws from "ws";

// Configure for different database types
export async function createDatabaseConnection() {
  // Check if user wants to use their MySQL database
  if (process.env.CUSTOM_DATABASE_URL) {
    console.log('🔗 Connecting to your MySQL database...');
    
    try {
      // Import MySQL schema
      const mysqlSchema = await import("../shared/schema-mysql");
      
      // Create MySQL connection
      const connection = await mysql.createConnection(process.env.CUSTOM_DATABASE_URL);
      const db = drizzleMySQL(connection, { schema: mysqlSchema, mode: 'default' });
      
      console.log('✅ Successfully connected to your MySQL database!');
      return { db, type: 'mysql', schema: mysqlSchema };
    } catch (error) {
      console.error('❌ Failed to connect to MySQL database:', error);
      console.log('🔄 Falling back to PostgreSQL...');
    }
  }
  
  // Use default PostgreSQL
  console.log('🔗 Using default PostgreSQL database...');
  
  // Configure Neon for WebSocket
  neonConfig.webSocketConstructor = ws;
  
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set. Did you forget to provision a database?");
  }
  
  // Import PostgreSQL schema
  const pgSchema = await import("../shared/schema");
  
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzlePostgres({ client: pool, schema: pgSchema });
  
  console.log('✅ Connected to PostgreSQL database');
  return { db, type: 'postgresql', schema: pgSchema };
}

// Export database instance
let dbInstance: any = null;
let dbType: string = 'postgresql';
let dbSchema: any = null;

export async function getDatabase() {
  if (!dbInstance) {
    const result = await createDatabaseConnection();
    dbInstance = result.db;
    dbType = result.type;
    dbSchema = result.schema;
  }
  return { db: dbInstance, type: dbType, schema: dbSchema };
}