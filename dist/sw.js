// Service Worker de House Lab para Notificaciones Push en Segundo Plano (iOS/PWA)

// Evento push de Firebase Cloud Messaging / Servidor
self.addEventListener('push', function(event) {
  console.log('[Service Worker] Notificación push recibida.');

  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      // Si el payload es texto simple
      data = { body: event.data.text() };
    }
  }

  // Título e imagen de notificación personalizadas al estilo Gregory House
  const title = data.title || '🚨 Diagnóstico Pendiente — Dr. House';
  const options = {
    body: data.body || 'El Dr. House te espera en el laboratorio. No hagas esperar al paciente. Entrena tu mente antes de que tu racha se muera.',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    vibrate: [200, 100, 200],
    data: {
      url: '/'
    },
    // Añadimos acciones rápidas para iOS
    actions: [
      { action: 'practicar', title: '🔬 Practicar Ahora' },
      { action: 'cerrar', title: 'Ignorar' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Evento click en la notificación push
self.addEventListener('notificationclick', function(event) {
  event.notification.close();

  if (event.action === 'practicar') {
    // Redirigir al laboratorio directamente
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then(function(clientList) {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
    );
  }
});
