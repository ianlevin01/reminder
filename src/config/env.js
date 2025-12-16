import dotenv from "dotenv";

dotenv.config();

const REQUIRED_ENVS = [
  "OPENAI_API_KEY",
  "PORT",
  "AWS_REGION",
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY"
];

const missing = REQUIRED_ENVS.filter(
  (key) => !process.env[key]
);

if (missing.length > 0) {
  console.error("❌ Faltan variables de entorno:");
  missing.forEach((k) => console.error(`   - ${k}`));
  process.exit(1); // ⛔ corta el proceso
}

export const env = {
  port: Number(process.env.PORT),
  openaiKey: process.env.OPENAI_API_KEY
};
