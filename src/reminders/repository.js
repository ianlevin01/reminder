import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
  UpdateCommand,
  ScanCommand
} from "@aws-sdk/lib-dynamodb";
import { v4 as uuidv4 } from "uuid";
import { env } from "../config/env.js";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION
});

const ddb = DynamoDBDocumentClient.from(client);

const TABLE = process.env.DYNAMO_TABLE_NAME;

/**
 * Crear recordatorio
 */
export async function saveReminder({
  userId,
  message,
  timestamp,
  repeat
}) {
  const reminder = {
    userId,
    reminderId: uuidv4(),
    message,
    timestamp,              // ISO string
    repeat: repeat || null, // "daily" | null
    active: true,
    sent: false
  };

  await ddb.send(
    new PutCommand({
      TableName: TABLE,
      Item: reminder
    })
  );

  return reminder;
}

/**
 * Obtener recordatorios activos de un usuario
 */
export async function getRemindersByUser(userId) {
  const res = await ddb.send(
    new QueryCommand({
      TableName: TABLE,
      KeyConditionExpression: "userId = :uid",
      FilterExpression: "active = :a",
      ExpressionAttributeValues: {
        ":uid": userId,
        ":a": true
      }
    })
  );

  return res.Items || [];
}

/**
 * Eliminar (desactivar) recordatorio
 */
export async function deleteReminderById(userId, reminderId) {
  await ddb.send(
    new UpdateCommand({
      TableName: TABLE,
      Key: { userId, reminderId },
      UpdateExpression: "SET active = :a",
      ExpressionAttributeValues: {
        ":a": false
      }
    })
  );
}

/**
 * Obtener recordatorios vencidos y no enviados
 * ⚠️ Usa Scan (MVP)
 */
export async function getDueReminders(now) {
  const res = await ddb.send(
    new ScanCommand({
      TableName: TABLE,
      FilterExpression:
        "#ts <= :now AND active = :a AND (attribute_not_exists(sent) OR sent = :s)",
      ExpressionAttributeNames: {
        "#ts": "timestamp"
      },
      ExpressionAttributeValues: {
        ":now": now,
        ":a": true,
        ":s": false
      }
    })
  );

  return res.Items || [];
}

/**
 * Marcar recordatorio como enviado
 */
export async function markAsSent(userId, reminderId) {
  await ddb.send(
    new UpdateCommand({
      TableName: TABLE,
      Key: { userId, reminderId },
      UpdateExpression: "SET sent = :s",
      ExpressionAttributeValues: {
        ":s": true
      }
    })
  );
}
