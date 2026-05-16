describe('Flujo de Autenticación y Navegación E2E', () => {
  it('Debería permitir al usuario iniciar sesión y redirigir al dashboard', () => {
    // 1. Visitar la página de login
    cy.visit('/login');

    // 2. Verificar que la página haya cargado
    cy.get('h2').contains('Bienvenido').should('be.visible');

    // 3. Ingresar credenciales (Asumimos credenciales de prueba en desarrollo)
    // En un entorno CI real, usaríamos variables de entorno (Cypress.env('TEST_USER'))
    cy.get('input[type="email"]').type('test_operator@coltrade.com');
    cy.get('input[type="password"]').type('Password123!');

    // 4. Enviar el formulario
    cy.get('button[type="submit"]').click();

    // 5. Verificar que fuimos redirigidos al dashboard general (overview)
    cy.url().should('include', '/overview');
    
    // 6. Verificar que el Navbar/Header se renderizó correctamente
    cy.get('header').should('be.visible');
    
    // 7. Navegar a Configuración para comprobar ruteo
    cy.contains('Configuración').click();
    cy.url().should('include', '/configuracion');
    
    // 8. Verificar que el componente de Tabs de Configuración funciona (el que refactorizamos)
    cy.contains('Perfil').should('be.visible');
    cy.contains('Empresa').should('be.visible');
  });

  it('Debería proteger rutas privadas', () => {
    // Intentar ir directo a una ruta protegida sin token
    cy.visit('/configuracion');
    
    // El middleware debe expulsarnos al login
    cy.url().should('include', '/login');
  });
});
