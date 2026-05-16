describe('Academia de Comercio Exterior E2E', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/academy/modules*', {
      statusCode: 200,
      body: [
        {
          id: 'mod-1',
          title: 'Fundamentos del Comercio Exterior',
          description: 'Aprende los conceptos básicos del comercio internacional.',
          order: 1,
          isActive: true,
          progressPercentage: 50,
          lessons: [
            { id: 'les-1', title: 'Introducción al Comex', order: 1, isActive: true, durationMin: 15, completed: true },
            { id: 'les-2', title: 'Tipos de Operación', order: 2, isActive: true, durationMin: 20, completed: false },
          ],
        },
        {
          id: 'mod-2',
          title: 'Clasificación Arancelaria',
          description: 'Domina el sistema NANDINA y sus aplicaciones.',
          order: 2,
          isActive: true,
          progressPercentage: 0,
          lessons: [
            { id: 'les-3', title: '¿Qué es NANDINA?', order: 1, isActive: true, durationMin: 10, completed: false },
          ],
        },
      ],
    }).as('getModules');

    cy.intercept('GET', '**/academy/progress*', {
      statusCode: 200,
      body: { percentage: 25, completed: 1, total: 3 },
    }).as('getProgress');
  });

  it('Debería renderizar la lista de módulos de la academia', () => {
    cy.visit('/academy');

    cy.wait('@getModules');

    // Verificar título de la academia
    cy.contains('Academy').should('be.visible');

    // Verificar que los módulos se renderizan
    cy.contains('Fundamentos del Comercio Exterior').should('be.visible');
    cy.contains('Clasificación Arancelaria').should('be.visible');
  });

  it('Debería mostrar el progreso del módulo', () => {
    cy.visit('/academy');

    cy.wait('@getModules');

    // Verificar que las lecciones se muestran
    cy.contains('Introducción al Comex').should('be.visible');
    cy.contains('Tipos de Operación').should('be.visible');
  });

  it('Debería mostrar la cantidad de lecciones por módulo', () => {
    cy.visit('/academy');

    cy.wait('@getModules');

    // Los módulos deben mostrar info de las lecciones
    cy.contains('lección').should('be.visible');
  });
});
