import { stitch } from "@google/stitch-sdk";
import fs from 'fs';
import path from 'path';

async function main() {
  const projectId = "8859412839068369168";
  console.log(`🔗 Conectando con Stitch para descargar pantallas del proyecto: ${projectId}...`);
  
  try {
    const project = stitch.project(projectId);
    const screens = await project.screens();
    
    if (screens.length === 0) {
      console.log("❌ No se encontraron pantallas en este proyecto.");
      return;
    }
    
    console.log(`📥 Se encontraron ${screens.length} pantallas. Iniciando descarga...`);
    
    // Crear el directorio de destino
    const outputDir = path.join(process.cwd(), 'src', 'stitch-screens');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    for (let i = 0; i < screens.length; i++) {
      const screen = screens[i];
      const indexStr = String(i + 1).padStart(2, '0');
      console.log(`\n[${indexStr}/${screens.length}] Procesando pantalla ID: ${screen.screenId}...`);
      
      try {
        const htmlUrl = await screen.getHtml();
        console.log(`  -> URL obtenida. Descargando contenido...`);
        
        const response = await fetch(htmlUrl);
        if (!response.ok) {
          throw new Error(`Error HTTP ${response.status} al descargar HTML`);
        }
        
        const htmlContent = await response.text();
        
        // Intentar inferir un nombre descriptivo buscando encabezados H1, H2, títulos o textos distintivos
        let inferredName = "pantalla_sin_titulo";
        
        // Buscar título de la pantalla
        const titleMatch = htmlContent.match(/<title>([^<]+)<\/title>/i);
        const h1Match = htmlContent.match(/<h1[^>]*>([^<]+)<\/h1>/i);
        const h2Match = htmlContent.match(/<h2[^>]*>([^<]+)<\/h2>/i);
        
        if (h1Match && h1Match[1]) {
          inferredName = h1Match[1].trim();
        } else if (titleMatch && titleMatch[1]) {
          inferredName = titleMatch[1].trim();
        } else if (h2Match && h2Match[1]) {
          inferredName = h2Match[1].trim();
        }
        
        // Limpiar el nombre para que sea seguro en nombres de archivos
        inferredName = inferredName
          .toLowerCase()
          .replace(/[^a-z0-9áéíóúñü\s-_]/g, '') // caracteres seguros
          .replace(/\s+/g, '_')                // espacios a guiones bajos
          .substring(0, 30);                   // acortar longitud
          
        if (!inferredName || inferredName === "pantalla_sin_titulo") {
          inferredName = `screen_${screen.screenId.substring(0, 8)}`;
        }
        
        const fileName = `${indexStr}_${inferredName}_${screen.screenId.substring(0, 6)}.html`;
        const filePath = path.join(outputDir, fileName);
        
        fs.writeFileSync(filePath, htmlContent, 'utf8');
        console.log(`  💾 Guardada como: src/stitch-screens/${fileName}`);
        
      } catch (err) {
        console.error(`  ❌ Error al descargar o procesar la pantalla ${screen.screenId}:`, err.message);
      }
    }
    
    console.log("\n✅ Sincronización completada. Todas las pantallas se han descargado en src/stitch-screens/");
  } catch (error) {
    console.error("❌ Error en la sincronización:", error.message);
  }
}

main();
