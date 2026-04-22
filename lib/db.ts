import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
});

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log("✅ Database query executed", {
      query: text.substring(0, 50),
      duration: `${duration}ms`,
      rows: result.rowCount,
    });
    return result;
  } catch (error) {
    console.error("❌ Database query error", {
      query: text.substring(0, 50),
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

export async function getClient() {
  return pool.connect();
}

export default pool;
