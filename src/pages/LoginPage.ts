// Importación de los tipos principales de Playwright:
// Page para el contexto de navegación y Locator para la definición de selectores
import { Page, Locator } from '@playwright/test';

// Page Object que representa la pantalla y el flujo de inicio de sesión
export class LoginPage {

    // Referencia al objeto Page de Playwright
    readonly page: Page;

    // Localizador del botón inicial de "Sign In" en la pantalla principal
    readonly signInButton: Locator;

    // Localizador del campo de entrada para el correo electrónico
    readonly emailInput: Locator;

    // Localizador del campo de entrada para la contraseña
    readonly passwordInput: Locator;

    // Localizador del botón de envío del formulario de login
    readonly submitButton: Locator;

    constructor(page: Page) {
        // Asignación del contexto de la página
        this.page = page;

        // Identificación del botón "Sign In" que abre el formulario de autenticación
        this.signInButton = page.getByRole('button', { name: 'Sign In' });

        // Identificación del input de correo electrónico por rol accesible
        this.emailInput = page.getByRole('textbox', { name: 'Email Address' });

        // Identificación del input de contraseña por rol accesible
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });

        // Identificación del botón "Sign In" dentro del formulario de login
        // Se acota la búsqueda al form para evitar colisiones con otros botones
        this.submitButton = page.locator('form').getByRole('button', { name: 'Sign In' });
    }

    async login(email: string, password: string) {
        // Apertura del formulario de autenticación
        await this.signInButton.click();

        // Ingreso del correo electrónico recibido como parámetro
        await this.emailInput.fill(email);

        // Ingreso de la contraseña recibida como parámetro
        await this.passwordInput.fill(password);

        // Envío del formulario de login
        await this.submitButton.click();
    }      
}
