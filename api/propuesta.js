// ==== Función serverless: propuesta con IA (Vercel) ====
// Recibe los datos de la propuesta y le pide el texto a un modelo de lenguaje.
// La clave vive solo en el servidor: configurar ANTHROPIC_API_KEY en Vercel
// (Settings → Environment Variables) y VITE_PROPUESTA_IA=si para activar el modo IA.

const MODELO = 'claude-haiku-5-5';
const TONOS = ['cercano', 'formal', 'entusiasta'];
const MAX_DATOS = 4000;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) return res.status(500).json({ error: 'Falta ANTHROPIC_API_KEY en el servidor' });

  const d = req.body ?? {};
  const contenido = JSON.stringify(d);
  if (contenido.length > MAX_DATOS) return res.status(413).json({ error: 'Datos demasiado largos' });
  const tono = TONOS.includes(d.tono) ? d.tono : 'cercano';
  const instrucciones = [
    'Escribe en español de Colombia una propuesta comercial breve (máximo 220 palabras) de un artista para una empresa.',
    'Estructura: título "Propuesta para <cliente>", saludo, quién es el artista, la propuesta para el evento, "Qué incluye:" con viñetas •,',
    'inversión con el precio exacto que se te da y el pago 50 % al confirmar y 50 % al terminar en una sola factura a través de Comfama, cierre y firma.',
    `Tono: ${tono}. No inventes premios, cifras ni clientes. Separa los párrafos con una línea en blanco. Responde solo con el texto.`,
  ].join(' ');

  try {
    const respuesta = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': clave, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: MODELO,
        max_tokens: 900,
        system: instrucciones,
        messages: [{ role: 'user', content: contenido }],
      }),
    });
    if (!respuesta.ok) return res.status(502).json({ error: 'El modelo no respondió' });
    const datos = await respuesta.json();
    const texto = datos.content?.find((b) => b.type === 'text')?.text?.trim();
    if (!texto) return res.status(502).json({ error: 'El modelo no devolvió texto' });
    return res.status(200).json({ texto });
  } catch {
    return res.status(502).json({ error: 'No se pudo contactar el modelo' });
  }
}
// ==== Fin función serverless ====
