import { Pool } from 'pg';
import dotenv from 'dotenv';

// Ye line Pool initialize hone se pehle honi chahiye
dotenv.config(); 

console.log("Database URL is:", process.env.DATABASE_URL); 

export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false 
  }
});