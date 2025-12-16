import { Router } from "express";
import { parseMessage } from "../ai/parseMessage.js";
import {
  createReminder,
  createDailyReminder,
  deleteReminder,
  listReminders
} from "../reminders/service.js";

const router = Router();

/**
 * POST /reminder/message
 * Body:
 * {
 *   "userId": "+5491112345678",
 *   "text": "recordame mañana a las 18 comprar pan"
 * }
 */
router.post("/message", async (req, res) => {
  const { userId, text } = req.body;

  if (!userId || !text) {
    return res.status(400).json({
      error: "userId y text son requeridos"
    });
  }

  try {
    // 1️⃣ Interpretar el mensaje con ChatGPT
    const intent = await parseMessage(text);

    let reply;

    // 2️⃣ Ejecutar acción según intención
    switch (intent.intent) {
      case "CREATE_ONE_TIME":
        await createReminder(userId, intent);
        reply = "⏰ Listo, te voy a recordar eso.";
        break;

      case "CREATE_DAILY":
        await createDailyReminder(userId, intent);
        reply = "🔁 Recordatorio diario creado.";
        break;

      case "DELETE":
        await deleteReminder(userId, intent.message);
        reply = "🗑️ Recordatorio eliminado.";
        break;

      case "LIST":
        const reminders = await listReminders(userId);
        reply = formatReminders(reminders);
        break;

      default:
        reply =
          "No entendí 😕. Probá por ejemplo: 'recordame mañana a las 18 comprar pan'.";
    }

    return res.json({ reply });

  } catch (error) {
    console.error("Error en /reminder/message:", error);
    return res.status(500).json({
      reply: "Ocurrió un error interno. Intentá de nuevo."
    });
  }
});

/**
 * Helper local para formatear recordatorios
 */
function formatReminders(reminders) {
  if (!reminders || reminders.length === 0) {
    return "No tenés recordatorios activos.";
  }

  return reminders
    .map((r, i) => {
      if (r.type === "DAILY") {
        return `${i + 1}. ${r.message} (todos los días a las ${r.time})`;
      }
      return `${i + 1}. ${r.message} (el ${r.remindAt})`;
    })
    .join("\n");
}

export default router;
