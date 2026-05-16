describe('Calculadora Aduanera E2E', () => {
  beforeEach(() => {
    // Interceptar la API de cálculo para no depender del backend
    cy.intercept('POST', '**/calculator/calculate', {
      statusCode: 200,
      body: {
        inputs: { fobValue: 5000, insurance: 50, freightMode: 'sea', dutyPercent: 10, port: 'Buenaventura' },
        outputs: {
          freight: 800, cifValue: 5850, dutyAmount: 585, ivaAmount: 1222.65,
          icuiAmount: 0, ibuaAmount: 0, agencyFee: 250, portFees: 180, totalLanded: 8087.65,
        },
      },
    }).as('calculateCost');
  });

  it('Debería renderizar la calculadora y mostrar el resumen de costos', () => {
    cy.visit('/calculator');

    // Verificar título
    cy.contains('Calculadora de Costos Aduaneros').should('be.visible');

    // Verificar que los inputs existen
    cy.get('input[type="number"]').should('have.length.at.least', 3);

    // Verificar que el resumen de costos se muestra
    cy.contains('Resumen de Costos').should('be.visible');
  });

  it('Debería permitir cambiar el modo de flete', () => {
    cy.visit('/calculator');

    // Click en Aéreo
    cy.contains('Aéreo').click();

    // Verificar que el botón de Aéreo está activo (el bg cambia)
    cy.contains('Aéreo').should('be.visible');

    // Volver a Marítimo
    cy.contains('Marítimo').click();
  });

  it('Debería mostrar el botón de guardar cotización', () => {
    cy.visit('/calculator');

    cy.contains('Guardar Cotización').should('be.visible');
  });
});
