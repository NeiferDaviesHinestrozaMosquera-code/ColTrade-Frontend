describe('Centro de Notificaciones E2E', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/notifications*', {
      statusCode: 200,
      body: {
        data: [
          {
            id: 'notif-1',
            tenantId: 'tenant-1',
            type: 'INFO',
            title: 'Bienvenido a ColTrade',
            message: 'Tu cuenta ha sido configurada exitosamente.',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'notif-2',
            tenantId: 'tenant-1',
            type: 'WARNING',
            title: 'Operación pendiente',
            message: 'Tienes una operación que requiere documentación adicional.',
            isRead: true,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
        unreadCount: 1,
      },
    }).as('getNotifications');
  });

  it('Debería renderizar la página de notificaciones con filtros', () => {
    cy.visit('/notificaciones');

    cy.contains('Centro de Notificaciones').should('be.visible');

    // Verificar que los filtros existen
    cy.get('select').should('have.length.at.least', 2);
  });

  it('Debería mostrar las tarjetas de estadísticas por tipo', () => {
    cy.visit('/notificaciones');

    // Verificar que las 4 categorías de estadísticas se renderizan
    cy.contains('Información').should('be.visible');
    cy.contains('Advertencia').should('be.visible');
    cy.contains('Alerta').should('be.visible');
    cy.contains('Sistema').should('be.visible');
  });

  it('Debería mostrar el botón de marcar todo leído cuando hay no-leídas', () => {
    cy.visit('/notificaciones');

    cy.wait('@getNotifications');

    // Debería mostrar contador de no leídas
    cy.contains('sin leer').should('be.visible');
  });
});
