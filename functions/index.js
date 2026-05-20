// Cloud Functions Serverless para House Lab (Notificaciones Push Programadas)
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { logger } = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

// Función programada que se ejecuta cada 30 minutos (cron: */30 * * * *)
exports.scheduledAlertCron = onSchedule("*/30 * * * *", async (event) => {
  logger.log("Iniciando verificación programada de progreso diario de House Lab...");

  // 1. Obtener la hora local de Chile (America/Santiago)
  const formatter = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    hour: "numeric",
    hour12: false
  });
  
  const currentHour = parseInt(formatter.format(new Date()), 10);
  logger.log(`Hora actual en Santiago de Chile: ${currentHour}:00`);

  // 2. Ventana de envío permitida: de 13:00 (1 PM) a 19:00 (7 PM)
  if (currentHour < 13 || currentHour > 19) {
    logger.log("Fuera de la ventana permitida (1 PM - 7 PM). Cancelando envíos.");
    return null;
  }

  const db = admin.firestore();
  
  try {
    // 3. Obtener todos los usuarios activos en Firestore
    const usersSnapshot = await db.collection("users").get();
    
    if (usersSnapshot.empty) {
      logger.log("No hay usuarios registrados en la base de datos.");
      return null;
    }

    const promises = [];

    usersSnapshot.forEach((doc) => {
      const userData = doc.data();
      const fcmToken = userData.fcmToken;
      
      if (!fcmToken) {
        logger.log(`Usuario ${doc.id} no tiene un FCM Token registrado. Omitiendo.`);
        return;
      }

      // Progreso y meta del nivel actual
      const completedToday = userData.lessonsCompletedToday || 0;
      const targetRequired = userData.dailyTarget || 20; // Principiante 20, Intermedio 30, Avanzado 40

      logger.log(`Usuario ${doc.id}: Meta ${completedToday}/${targetRequired}`);

      // 4. Kill-Switch Diario: Si cumplió la meta, se silencia
      if (completedToday >= targetRequired) {
        logger.log(`Kill-Switch activado para ${doc.id}. Meta diaria alcanzada. Silenciando recordatorios.`);
        return;
      }

      // Si le faltan lecciones, programar el envío del Push
      const message = {
        token: fcmToken,
        notification: {
          title: "🔬 Diagnóstico Crítico Pendiente",
          body: `Te faltan ${targetRequired - completedToday} lecciones hoy. El Dr. House no tolera la holgazanería en su clínica.`
        },
        android: {
          priority: "high"
        },
        apns: {
          payload: {
            aps: {
              badge: 1,
              sound: "default"
            }
          }
        }
      };

      promises.push(
        admin.messaging().send(message)
          .then((response) => {
            logger.log(`Notificación enviada con éxito a ${doc.id}: ${response}`);
          })
          .catch((error) => {
            logger.error(`Error enviando notificación a ${doc.id}:`, error);
          })
      );
    });

    await Promise.all(promises);
    logger.log("Cierre de proceso de alertas programadas finalizado.");
    return null;
  } catch (error) {
    logger.error("Error crítico en la ejecución de la scheduledAlertCron: ", error);
    return null;
  }
});
