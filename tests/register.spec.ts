import { test, expect } from '@playwright/test';

test('user registration', async ({ page }) => {
    const uniqueEmail = `testuser+${Date.now()}@bahnhof-ua.st`;

    await page.goto('https://dali.utv.st/client-area/#/register');

    await expect(page).toHaveURL(/register/);

    // Verify registration form is visible
    await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();

    // Fill in personal details
    await page.getByRole('textbox', { name: 'First name' }).fill('Test');
    await page.getByRole('textbox', { name: 'Last name' }).fill('User');
    await page.getByRole('textbox', { name: 'Email' }).fill(uniqueEmail);

    // Fill in password fields (labels include "Show password" button text)
    await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill('7880114qQ!');
    await page.getByRole('textbox', { name: 'Confirm password Show password', exact: true }).fill('7880114qQ!');

    // Accept terms of service
    await page.getByRole('checkbox', { name: /I accept the/i }).check();

    // reCAPTCHA is present — pause here to solve it manually before submitting
    await page.pause();

    // Submit the registration form
    await page.getByRole('button', { name: 'Register' }).click();

    // Verify successful registration
    await page.waitForURL(/my-services|dashboard|confirm|success|login/, { timeout: 30000 });
});
