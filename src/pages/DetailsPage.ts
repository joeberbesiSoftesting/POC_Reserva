// Importación de los tipos base de Playwright:
// Page para el contexto del navegador y Locator para definir selectores
import { Page, Locator } from '@playwright/test';

// Page Object que representa la pantalla de detalles de una película
export class DetailsPage {

    // Referencia al objeto Page de Playwright
    readonly page: Page;

    // Localizador del mensaje que indica que no hay shows programados
    readonly noShowsMessage: Locator;

    // Localizador de la sección que contiene los shows disponibles
    readonly showsSection: Locator;

    // Localizador de las tarjetas individuales de cada show
    readonly showCards: Locator;

    constructor(page: Page) {
        // Asignación del contexto de la página
        this.page = page;

        // Identificación del texto que se muestra cuando no existen shows
        this.noShowsMessage = page.getByText('No shows scheduled for this movie yet.');

        // Anclaje principal de la sección de shows:
        // se parte del encabezado "Available Shows" y se accede a su contenedor padre
        this.showsSection = page
            .getByRole('heading', { name: 'Available Shows' })
            .locator('..');

        // Localización de cada show válido dentro de la sección:
        // - contenedor div.p-4
        // - contiene un enlace de navegación hacia /book-ticket/
        // - contiene un párrafo con el texto de asientos disponibles
        this.showCards = this.showsSection.locator(
            'div.p-4:has(a[href^="/book-ticket/"]):has(p.text-sm.text-muted-foreground:has-text("seats available"))'
        );
    }

    async hasNoShows(): Promise<boolean> {
        // Verificación de visibilidad del mensaje de "no shows"
        // En caso de error o timeout, se retorna false para evitar fallos duros
        return await this.noShowsMessage.isVisible().catch(() => false);
    }

    /**
     * Apertura del primer show que tenga asientos disponibles (X > 0)
     * Retorna true si se logra abrir un show válido
     * Retorna false si no existe ningún show seleccionable
     */
    async openFirstShowWithAvailableSeats(): Promise<boolean> {

        // Espera controlada a uno de dos estados posibles:
        // - que aparezca al menos un show
        // - o que se muestre el mensaje de "no shows"
        await Promise.race([
            this.showCards
                .first()
                .waitFor({ state: 'visible'})
                .catch(() => {}),
            this.noShowsMessage
                .waitFor({ state: 'visible'})
                .catch(() => {}),
        ]);

        // Obtención del número total de shows detectados
        const count = await this.showCards.count();

        // Salida temprana si no existe ningún show disponible
        if (count === 0) return false;

        // Iteración secuencial sobre cada tarjeta de show encontrada
        for (let i = 0; i < count; i++) {

            // Referencia a la tarjeta del show actual
            const card = this.showCards.nth(i);

            // Localización del párrafo que contiene la información de asientos
            const seatsP = card
                .locator('p.text-sm.text-muted-foreground')
                .filter({ hasText: 'seats available' })
                .first();

            // Extracción del texto crudo de asientos disponibles
            const rawSeatsText = await seatsP
                .innerText({})
                .catch(() => '');

            // Normalización del texto para facilitar el parseo
            const normalized = rawSeatsText.replace(/\s+/g, ' ').trim();

            // Atajo de descarte rápido:
            // si el texto inicia con "0 of", no hay asientos disponibles
            if (/^0\s+of\s+/i.test(normalized)) continue;

            // Parseo del número de asientos disponibles desde el texto
            const available = this.parseAvailableSeats(normalized);

            // Continuación si el formato del texto no es válido
            if (available === null) continue;

            // Validación de existencia de asientos disponibles
            if (available > 0) {

                // Localización del enlace que navega a la página de reserva
                const bookLink = card.locator('a[href^="/book-ticket/"]');

                // Asegura que el enlace esté visible en pantalla antes del click
                await bookLink.scrollIntoViewIfNeeded();

                // Click sincronizado con la navegación a la URL de booking
                await Promise.all([
                    this.page.waitForURL(/\/book-ticket\//, {  }),
                    bookLink.click(),
                ]);

                // Retorno exitoso al abrir un show válido
                return true;
            }
        }

        // Retorno final si ningún show cumple las condiciones
        return false;
    }

    // Método auxiliar para extraer el número de asientos disponibles
    // a partir del texto con formato "X of Y seats available"
    private parseAvailableSeats(text: string): number | null {

        // Expresión regular para capturar el número de asientos disponibles
        const match = text.match(/(\d+)\s+of\s+\d+\s+seats\s+available/i);

        // Retorno nulo si el formato no coincide
        if (!match) return null;

        // Conversión del valor capturado a número
        const available = Number(match[1]);

        // Validación final del número parseado
        return Number.isNaN(available) ? null : available;
    }
}
