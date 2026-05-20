import { stitch } from "@google/stitch-sdk";

async function main() {
  console.log("🔗 Conectando con Stitch y listando proyectos...");
  try {
    const projects = await stitch.projects();
    if (projects.length === 0) {
      console.log("❌ No se encontraron proyectos en tu cuenta de Stitch.");
      return;
    }
    
    console.log(`\n📂 Proyectos encontrados (${projects.length}):`);
    for (const project of projects) {
      console.log(`\n• Proyecto: ${project.title || "Sin título"} (ID: ${project.projectId})`);
      try {
        const screens = await project.screens();
        console.log(`  Pantallas disponibles: ${screens.length}`);
        for (const screen of screens) {
          console.log(`    - Pantalla: ${screen.title || "Sin título"} (ID: ${screen.screenId})`);
        }
      } catch (err) {
        console.log(`  ⚠️ Error al listar pantallas de este proyecto: ${err.message}`);
      }
    }
  } catch (error) {
    console.error("❌ Error de Stitch SDK:", error.message);
  }
}

main();
