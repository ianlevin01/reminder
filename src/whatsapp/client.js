import pkg from "whatsapp-web.js";
import qrcode from "qrcode-terminal";

const { Client, LocalAuth } = pkg;

let client;

/**
 * Inicializa WhatsApp Web
 * Se ejecuta UNA sola vez al levantar el server
 */
export async function initWhatsApp() {
  client = new Client({
    authStrategy: new LocalAuth(), // guarda sesión en disco
    puppeteer: {
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    }
  });

  client.on("qr", (qr) => {
    console.log("📱 Escaneá este QR con WhatsApp:");
    qrcode.generate(qr, { small: true });
  });

  client.on("ready", () => {
    console.log("✅ WhatsApp listo");
  });

  client.on("auth_failure", () => {
    console.error("❌ Error de autenticación");
  });

  await client.initialize();
}

/**
 * Envía un mensaje de WhatsApp
 */
export async function sendWhatsAppMessage(to, message) {
  if (!client) {
    throw new Error("WhatsApp no inicializado");
  }

  const chatId = `${to}@c.us`;

  await client.sendMessage(chatId, message);
}
