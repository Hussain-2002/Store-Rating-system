import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from "@shared/schema";

// Create the MySQL connection
export async function createMySQLConnection() {
  // Check if we have a custom database URL (your MySQL database)
  if (process.env.CUSTOM_DATABASE_URL) {
    console.log('Connecting to your MySQL database...');
    
    const connection = await mysql.createConnection(process.env.CUSTOM_DATABASE_URL);
    return drizzle(connection, { schema, mode: 'default' });
  }
  
  // Fallback to the default PostgreSQL if no custom database is provided
  throw new Error("CUSTOM_DATABASE_URL not provided. Please set your MySQL connection string.");
}

// Default export for backwards compatibility
let db: any;

export async function initializeDatabase() {
  try {
    db = await createMySQLConnection();
    console.log('✅ MySQL database connected successfully');
    return db;
  } catch (error) {
    console.error('❌ Failed to connect to MySQL database:', error);
    
    // Fall back to PostgreSQL
    console.log('🔄 Falling back to PostgreSQL database...');
    const { db: pgDb } = await import('./db');
    return pgDb;
  }
}

export { db };