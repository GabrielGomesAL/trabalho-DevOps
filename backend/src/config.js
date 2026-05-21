const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

function readRequiredEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Variavel obrigatoria ausente: ${name}`);
  }

  return value;
}

module.exports = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: readRequiredEnv("DATABASE_URL"),
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:8080"
};
