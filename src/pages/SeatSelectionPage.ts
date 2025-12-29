// Importación de tipos y utilidades de Playwright:
// Page para el contexto del navegador, Locator para definir selectores
// expect para aserciones dentro de la Page Object
import { Page, Locator, expect } from '@playwright/test';

// Page Object que representa la pantalla de selección de asientos
export class SeatSelectionPage {

    // Referencia al objeto Page de Playwright
    readonly page: Page;

    // Título visible que identifica la sección de selección de asientos
    readonly selectYourSeatsTitle: Locator;

    // Título visible que identifica el resumen de la reserva
    readonly bookingSummaryTitle: Locator;

    // Conjunto de botones correspondientes a asientos (solo números)
    readonly seatButtons: Locator;

    // Botón de reserva ("Book X Ticket(s)") cuyo texto puede variar
    readonly bookButton: Locator;

    // Toast/mensaje de éxito esperado tras completar la reserva
    readonly successToast: Locator;

    constructor(page: Page) {
        // Asignación del contexto de la página
        this.page = page;

        // Localización del texto que indica que se está en la pantalla correcta
        this.selectYourSeatsTitle = page.getByText('Select Your Seats');

        // Localización del título del resumen de compra/reserva
        this.bookingSummaryTitle = page.getByText('Booking Summary');

        // Localización del toast de éxito después de reservar los tickets
        this.successToast = page.getByText('Tickets booked successfully!');

        // Selección de botones que representan asientos:
        // se filtran botones cuyo texto sea únicamente numérico
        this.seatButtons = page
        .getByRole('button')
        .filter({ hasText: /^\d+$/ });

        // Selección del botón de reserva:
        // el texto cambia (Book 1 Ticket, Book 2 Tickets, etc.)
        // por eso se usa una expresión regular basada en "Book"
        this.bookButton = page.getByRole('button', { name: /Book/i });
    }

    async assertOnSeatSelectionPage() {
        // Verificación de elementos base para asegurar que la pantalla cargó
        await expect(this.selectYourSeatsTitle).toBeVisible();
        await expect(this.bookingSummaryTitle).toBeVisible();
    }

    async selectFirstAvailableSeat() {
        // Conteo total de asientos detectados según el criterio del locator
        const count = await this.seatButtons.count();

        // Falla controlada si no se detectan asientos (posible cambio de HTML o carga incompleta)
        if (count === 0) {
        throw new Error('No encontré botones de asientos (¿cambió el HTML o no cargaron?).');
        }

        // Iteración sobre los asientos detectados para encontrar el primero habilitado
        for (let i = 0; i < count; i++) {
        const seat = this.seatButtons.nth(i);

        // Descarte de asientos deshabilitados
        if (await seat.isDisabled()) continue;

        // Asegura visibilidad en viewport antes del click (por posibles scrolls)
        await seat.scrollIntoViewIfNeeded();

        // Selección del asiento habilitado
        await seat.click();
        return;
        }

        // Falla controlada si todos los asientos detectados están deshabilitados
        throw new Error('Todos los asientos detectados están deshabilitados.');
    }

    async bookSelectedSeats() {
        // Validación previa: el botón de reservar debe estar habilitado después de seleccionar un asiento
        await expect(this.bookButton).toBeEnabled();

        // Acción de reserva
        await this.bookButton.click();

        // Validación final: aparición del toast de éxito
        await expect(this.successToast).toBeVisible();
    }
}
