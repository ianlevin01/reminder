import { v4 as uuidv4 } from "uuid";
import {
  saveReminder,
  getRemindersByUser,
  deleteReminderById
} from "./repository.js";

/**
 * Recordatorio único
 */
export async function createReminder(userId, intent) {
  if (!intent.datetime || !intent.message) {
    throw new Error("Datos insuficientes para crear recordatorio");
  }

  const reminder = {
    userId,
    reminderId: uuidv4(),
    message: intent.message,
    type: "ONE_TIME",
    remindAt: intent.datetime,
    status: "ACTIVE",
    createdAt: new Date().toISOString()
  };

  await saveReminder(reminder);
}

/**
 * Recordatorio diario
 */
export async function createDailyReminder(userId, intent) {
  if (!intent.time || !intent.message) {
    throw new Error("Datos insuficientes para recordatorio diario");
  }

  const reminder = {
    userId,
    reminderId: uuidv4(),
    message: intent.message,
    type: "DAILY",
    time: intent.time,
    status: "ACTIVE",
    createdAt: new Date().toISOString()
  };

  await saveReminder(reminder);
}

/**
 * Eliminar recordatorio (por texto aproximado)
 */
export async function deleteReminder(userId, message) {
  const reminders = await getRemindersByUser(userId);

  const reminder = reminders.find(r =>
    r.message.toLowerCase().includes(message.toLowerCase())
  );

  if (!reminder) {
    throw new Error("No se encontró un recordatorio con ese texto");
  }

  await deleteReminderById(userId, reminder.reminderId);
}

/**
 * Listar recordatorios
 */
export async function listReminders(userId) {
  const reminders = await getRemindersByUser(userId);

  return reminders.filter(r => r.status === "ACTIVE");
}
