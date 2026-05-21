const { Pool } = require("pg");

function createPool(connectionString) {
  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
  });
}

async function waitForDatabase(pool, attempts = 15) {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (error) {
      lastError = error;
      const delay = Math.min(1000 * attempt, 5000);
      console.warn(`Banco indisponivel na tentativa ${attempt}/${attempts}. Nova tentativa em ${delay}ms.`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

async function checkDatabase(pool) {
  await pool.query("SELECT 1");
  return true;
}

module.exports = {
  checkDatabase,
  createPool,
  waitForDatabase
};
