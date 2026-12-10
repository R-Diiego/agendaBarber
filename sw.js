self.addEventListener('push', function (event) {
    if (event.data) {
        try {
            const data = event.data.json();
            const options = {
                body: data.body || 'Novo agendamento recebido!',
                icon: '/logo.png',
                badge: '/logo.png',
                vibrate: [100, 50, 100],
                data: {
                    url: data.url || '/admin.html'
                }
            };

            event.waitUntil(
                self.registration.showNotification(data.title || 'BarberAgenda', options)
            );
        } catch (e) {
            console.error('Erro ao processar push data:', e);
        }
    }
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
            if (clientList.length > 0) {
                let client = clientList[0];
                for (let i = 0; i < clientList.length; i++) {
                    if (clientList[i].focused) {
                        client = clientList[i];
                    }
                }
                return client.focus();
            }
            return clients.openWindow(event.notification.data.url);
        })
    );
});
