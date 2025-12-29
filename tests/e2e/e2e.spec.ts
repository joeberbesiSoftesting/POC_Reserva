// Importación de utilidades base de Playwright Test:
// test para definición de escenarios y expect para aserciones
import { test, expect } from '@playwright/test';

// Importación de Page Objects que representan cada vista del flujo
// Se mantienen las rutas originales del proyecto
import { LoginPage } from '../../src/pages/LoginPage';
import { DetailsPage } from '../../src/pages/DetailsPage';
import { SeatSelectionPage } from '../../src/pages/SeatSelectionPage';
import { HomePage } from '../../src/pages/HomePage';

// Hook que se ejecuta antes de cada test
// Garantiza que la navegación siempre inicie desde la ruta raíz
test.beforeEach(async ({ page }) => {
  // Acceso a la URL base para asegurar un estado inicial consistente
  await page.goto('/');
});

// Escenario end to end que cubre el flujo completo del usuario:
// login, navegación a detalles, selección de show, elección de silla y pago
test('Flujo completo: login -> details -> show -> selección silla -> pago', async ({ page }) => {

  // Inicialización de la Page Object encargada del login
  const loginPage = new LoginPage(page);

  // Inicialización de la Page Object de la pantalla principal
  const homePage = new HomePage(page);

  // Inicialización de la Page Object de la vista de detalles de la película
  const detailsPage = new DetailsPage(page);

  // Inicialización de la Page Object de la vista de selección de asientos
  const seatPage = new SeatSelectionPage(page);

  // Step 1: autenticación del usuario y validación de sesión activa
  await test.step('1) Login y validar sesión iniciada', async () => {

    // Ejecución del flujo de autenticación con credenciales de prueba
    await loginPage.login('qa.playwright.test@gmail.com', 'Test123.*');

    // Validación encapsulada del estado de sesión iniciada
    await homePage.assertLoggedIn();
  });

  // Step 2: búsqueda de una película con shows disponibles y cupos mayores a cero
  await test.step('2) Buscar peli con shows y cupos (>0) y entrar al show', async () => {

    // Obtención del total de películas listadas en la home
    const total = await homePage.getMoviesCount();

    // Bandera de control para verificar apertura exitosa de un show válido
    let found = false;

    // Iteración sobre el listado de películas disponibles
    for (let i = 0; i < total; i++) {

      // Retorno a la home en cada iteración para reiniciar el estado de navegación
      await page.goto('/'); // estable: reinicia estado

      // Acceso a la vista de detalles de la película según el índice actual
      await homePage.clickDetailsByIndex(i);

      // Espera explícita a la carga del encabezado de shows disponibles
      await expect(page.getByRole('heading', { name: 'Available Shows' })).toBeVisible({
      });

      // Continuación del loop en caso de no existir shows disponibles
      if (await detailsPage.hasNoShows()) continue;

      // Apertura del primer show que cuente con asientos disponibles
      const opened = await detailsPage.openFirstShowWithAvailableSeats();

      // Control de salida del loop al encontrar un show válido
      if (opened) {
        found = true;
        break;
      }
    }

    // Aserción final que garantiza la existencia de al menos un show seleccionable
    expect(found).toBeTruthy();
  });

  // Step 3: selección de una silla disponible dentro del show
  await test.step('3) Seleccionar la primera silla habilitada', async () => {

    // Verificación de la carga correcta de la pantalla de selección de asientos
    await seatPage.assertOnSeatSelectionPage();

    // Selección de la primera silla disponible encontrada en el mapa
    await seatPage.selectFirstAvailableSeat();
  });

  // Step 4: confirmación de la reserva y validación del resultado exitoso
  await test.step('4) Confirmar compra y validar toast de éxito', async () => {

    // Ejecución del proceso de reserva de los asientos seleccionados
    await seatPage.bookSelectedSeats();
  });
});
