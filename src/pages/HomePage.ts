// Importación de tipos y utilidades de Playwright:
// Page para el contexto del navegador, Locator para los selectores
// expect para realizar aserciones dentro de la Page Object
import { Page, Locator, expect } from '@playwright/test';

// Page Object que representa la pantalla principal (Home)
export class HomePage {

    // Referencia al objeto Page de Playwright
    readonly page: Page;

    // Localizador del botón de inicio de sesión
    readonly signInButton: Locator;

    // Localizador del ícono de usuario (visible cuando hay sesión activa)
    readonly userIcon: Locator;

    // Localizador de todos los botones "Details" asociados a las películas
    readonly detailsButtons: Locator;

    constructor(page: Page) {
        // Asignación del contexto de la página
        this.page = page;

        // Identificación del botón "Sign In" por rol y nombre accesible
        this.signInButton = page.getByRole('button', { name: 'Sign In' });

        // Identificación del ícono de usuario por rol y nombre accesible
        this.userIcon = page.getByRole('img', { name: 'User' });

        // Localización de todos los botones "Details" disponibles en la home
        // Se asume que cada uno corresponde a una película listada
        this.detailsButtons = page.getByRole('button', { name: 'Details' });
    }

    async assertLoggedOut() {
        // Validación de estado sin sesión:
        // el botón de inicio de sesión debe ser visible
        await expect(this.signInButton).toBeVisible();

        // El ícono de usuario no debe estar presente
        await expect(this.userIcon).toBeHidden();
    }

    async assertLoggedIn() {
        // Validación de estado con sesión activa:
        // el ícono de usuario debe ser visible
        await expect(this.userIcon).toBeVisible();

        // El botón de inicio de sesión debe estar oculto
        await expect(this.signInButton).toBeHidden();
    }

    async getMoviesCount(): Promise<number> {
        // Espera explícita a que al menos un botón "Details" esté visible,
        // garantizando que la lista de películas haya cargado correctamente
        await this.detailsButtons.first().waitFor({ state: 'visible', timeout: 15000 });

        // Retorna la cantidad total de películas disponibles
        return await this.detailsButtons.count();
    }

    async clickDetailsByIndex(index: number) {
        // Obtención del total de películas disponibles
        const total = await this.getMoviesCount();

        // Validación defensiva del índice recibido para evitar accesos fuera de rango
        expect(index, `Index fuera de rango. Total pelis: ${total}`).toBeLessThan(total);

        // Click sobre el botón "Details" correspondiente al índice indicado
        await this.detailsButtons.nth(index).click();
    }
}
