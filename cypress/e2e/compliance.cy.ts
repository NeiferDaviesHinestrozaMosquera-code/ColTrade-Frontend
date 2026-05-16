describe('Cumplimiento SARLAFT E2E', () => {
  beforeEach(() => {
    // Interceptar la API de compliance para resultados vacíos (sin coincidencias)
    cy.intercept('GET', '**/compliance/search*', {
      statusCode: 200,
      body: { query: 'test', matches: 0, results: [] },
    }).as('complianceSearch');

    // Interceptar historial
    cy.intercept('GET', '**/compliance/history*', {
      statusCode: 200,
      body: [
        {
          id: 'test-1',
          query: 'Empresa Test SAS',
          matchCount: 0,
          maxRiskLevel: null,
          createdAt: new Date().toISOString(),
          userId: 'user-1',
        },
      ],
    }).as('complianceHistory');
  });

  it('Debería renderizar la página de cumplimiento SARLAFT', () => {
    cy.visit('/compliance');

    cy.contains('Cumplimiento Legal (SARLAFT)').should('be.visible');
    cy.contains('Validador de Cumplimiento').should('be.visible');
  });

  it('Debería permitir realizar una búsqueda', () => {
    cy.visit('/compliance');

    // Ingresar texto de búsqueda
    cy.get('input[placeholder*="Nombre"]').type('Juan Pérez');

    // Click en buscar
    cy.contains('Buscar').click();

    // Esperar la respuesta
    cy.wait('@complianceSearch');

    // Verificar resultado limpio
    cy.contains('Todo en orden').should('be.visible');
  });

  it('Debería mostrar el historial de verificaciones', () => {
    cy.visit('/compliance');

    cy.wait('@complianceHistory');

    // Verificar que el historial se renderiza
    cy.contains('Historial de Verificaciones').should('be.visible');
    cy.contains('Empresa Test SAS').should('be.visible');
  });
});
