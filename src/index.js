import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { initWhatsApp } from "./whatsapp/client.js";
import reminderRoutes from "./routes/reminder-routes.js";

// ⚠️ IMPORTANTE: solo importar, no ejecutar nada acá
import "./reminders/scheduler.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json());
app.use(cors());

// Health check
app.get("/health", (_, res) => {
  res.send("OK");
});

// Rutas
app.use("/reminder", reminderRoutes);

await initWhatsApp();
// Server
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
