import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  // Asegurar que solo se admiten peticiones POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Utilizar POST.' });
  }

  try {
    const { modo, situacion, respuestaUsuario, formulaHint, modelo = 'gemini-1.5-pro' } = req.body;

    if (!modo || !situacion) {
      return res.status(400).json({ error: 'Faltan parámetros requeridos: modo y situacion.' });
    }

    // 1. Obtener la API Key de Gemini:
    // Primero buscar en variables de entorno del servidor. Si no existe, buscar en el header x-gemini-api-key (ingresada por el usuario en el Setup local).
    const apiKey = process.env.GEMINI_API_KEY || req.headers['x-gemini-api-key'];

    if (!apiKey) {
      return res.status(401).json({
        error: 'API Key de Gemini no encontrada. Por favor, configúrala en las variables de entorno del servidor o ingrésala en la pantalla de Setup.'
      });
    }

    // 2. Cargar el System Prompt desde la carpeta conocimiento/
    const systemPromptPath = path.join(process.cwd(), 'conocimiento', 'system-prompt.md');
    let systemPrompt = '';
    
    try {
      systemPrompt = fs.readFileSync(systemPromptPath, 'utf8');
    } catch (fsErr) {
      console.error('Error al leer system-prompt.md:', fsErr);
      return res.status(500).json({ error: 'No se pudo cargar el system-prompt.md en el servidor.' });
    }

    // 3. Construir el mensaje del usuario según el modo de ejecución
    let userMessage = '';
    if (modo === 'generar') {
      userMessage = `Modo: generar\nSituación: ${situacion}`;
      if (formulaHint) {
        userMessage += `\nFórmula sugerida: ${formulaHint}`;
      }
    } else if (modo === 'evaluar') {
      userMessage = `Modo: evaluar\nSituación: ${situacion}\nRespuesta del usuario: ${respuestaUsuario}`;
      if (formulaHint) {
        userMessage += `\nFórmula esperada: ${formulaHint}`;
      }
    } else if (modo === 'analizar') {
      userMessage = `Modo: analizar\nSituación: ${situacion}`;
    } else if (modo === 'vivo') {
      userMessage = `Modo: vivo\nTranscripción de audio: ${situacion}`;
    } else {
      return res.status(400).json({ error: `Modo inválido: ${modo}. Debe ser generar, evaluar, analizar o vivo.` });
    }

    // 4. Llamar a la API de Gemini (Google AI Studio)
    // El modelo se puede parametrizar (ej: gemini-1.5-pro, gemini-1.5-flash, gemini-2.0-flash, etc.)
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${apiKey}`;

    const requestBody = {
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userMessage }]
        }
      ],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 1000,
        responseMimeType: 'application/json'
      }
    };

    console.log(`[Backend] Enviando petición a Gemini (${modelo}) en modo: ${modo}`);
    
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('[Backend] Error de la API de Gemini:', errorData);
      return res.status(response.status).json({
        error: 'Error devuelto por la API de Gemini.',
        details: errorData
      });
    }

    const data = await response.json();
    
    // Validar estructura de respuesta
    if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content || !data.candidates[0].content.parts[0]) {
      return res.status(500).json({ error: 'La respuesta de la IA no contiene el formato esperado.' });
    }

    // Extraer el texto JSON devuelto por Gemini
    const rawText = data.candidates[0].content.parts[0].text;
    
    // Analizar el texto para asegurar que es un JSON válido y devolverlo directamente al cliente
    try {
      const parsedJson = JSON.parse(rawText.trim());
      return res.status(200).json(parsedJson);
    } catch (parseErr) {
      console.error('[Backend] Error al parsear el JSON de la respuesta de Gemini:', rawText);
      return res.status(500).json({
        error: 'La IA no devolvió un JSON estructurado válido.',
        rawText: rawText
      });
    }

  } catch (globalErr) {
    console.error('[Backend] Error global en la función serverless:', globalErr);
    return res.status(500).json({ error: 'Error interno del servidor en la función api/gemini.' });
  }
}
