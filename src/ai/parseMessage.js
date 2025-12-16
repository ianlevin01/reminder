import "../config/env.js";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const SYSTEM_PROMPT = `
Sos un asistente que interpreta mensajes de WhatsApp para un bot de recordatorios.

REGLAS IMPORTANTES:
- Respondé SIEMPRE con JSON válido
- NO escribas texto fuera del JSON
- NO agregues explicaciones
- Zona horaria: America/Argentina/Buenos_Aires

INTENCIONES PERMITIDAS:
- CREATE_ONE_TIME
- CREATE_DAILY
- DELETE
- LIST
- UNKNOWN

FORMATO DE RESPUESTA SEGÚN INTENCIÓN:

CREATE_ONE_TIME:
{
  "intent": "CREATE_ONE_TIME",
  "datetime": "ISO-8601 con zona horaria",
  "message": "texto corto del recordatorio"
}

CREATE_DAILY:
{
  "intent": "CREATE_DAILY",
  "time": "HH:mm",
  "message": "texto corto del recordatorio"
}

DELETE:
{
  "intent": "DELETE",
  "message": "texto que identifique el recordatorio"
}

LIST:
{
  "intent": "LIST"
}

Si el mensaje no es claro o no encaja en ninguna intención:
{
  "intent": "UNKNOWN"
}

EJEMPLOS:

Usuario: "recordame mañana a las 18 comprar pan"
Respuesta:
{
  "intent": "CREATE_ONE_TIME",
  "datetime": "2025-12-14T18:00:00-03:00",
  "message": "comprar pan"
}

Usuario: "todos los días a las 9 tomar la pastilla"
Respuesta:
{
  "intent": "CREATE_DAILY",
  "time": "09:00",
  "message": "tomar la pastilla"
}

Usuario: "borra el recordatorio de comprar pan"
Respuesta:
{
  "intent": "DELETE",
  "message": "comprar pan"
}

Usuario: "que recordatorios tengo?"
Respuesta:
{
  "intent": "LIST"
}
`;

export async function parseMessage(text) {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: text }
      ]
    });

    const content = completion.choices[0].message.content;

    return JSON.parse(content);
  } catch (error) {
    console.error("Error parseando mensaje:", error);
    return { intent: "UNKNOWN" };
  }
}
