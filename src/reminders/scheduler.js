import cron from "node-cron";
import {
  getDueReminders,
  markAsSent
} from "./repository.js";
import { sendWhatsAppMessage } from "../whatsapp/client.js";

/**
 * Corre cada minuto
 */
cron.schedule("* * * * *", async () => {
  console.log("⏰ Scheduler corriendo...");

  const now = new Date().toISOString();

  try {
    const reminders = await getDueReminders(now);

    for (const reminder of reminders) {
      // Enviar mensaje
      await sendWhatsAppMessage(
        reminder.userId,
        `⏰ Recordatorio: ${reminder.message}`
      );

      // Marcar como enviado
      await markAsSent(reminder.userId, reminder.reminderId);
    }
  } catch (error) {
    console.error("❌ Error en scheduler:", error);
  }
});
