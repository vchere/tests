import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const EMAIL = 'testuser+1774884990113@bahnhof-ua.st';
const PASSWORD = '7880114qQ!';
const BASE_URL = 'https://dali.utv.st/client-area';
const AUTH_FILE = path.join(__dirname, '.auth', 'user-1774884990113.json');

// Ensure auth directory and an empty placeholder exist so storageState can load on first run
fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
if (!fs.existsSync(AUTH_FILE)) {
    fs.writeFileSync(AUTH_FILE, JSON.stringify({ cookies: [], origins: [] }));
}

test.describe.serial('user 1774884990113 flow', () => {
    test.skip(({ browserName }) => browserName !== 'chromium',
        'Stripe payment iframes require Chromium');

    // All tests in this suite start with the saved auth state
    test.use({ storageState: AUTH_FILE });

    test('1 - login', async ({ page }) => {
        await page.goto(`${BASE_URL}/#/login`);
        await expect(page).toHaveURL(/login/);
        await page.getByRole('textbox', { name: 'Email' }).fill(EMAIL);
        await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(PASSWORD);
        await page.getByRole('button', { name: 'Log in', exact: true }).click();
        await page.waitForURL(`${BASE_URL}/#/my-services`);

        // Save auth cookies — reused by all subsequent tests
        await page.context().storageState({ path: AUTH_FILE });
    });

    test('2 - add funds', async ({ page }) => {
        await page.goto(`${BASE_URL}/#/add-funds`);
        await expect(page.getByRole('heading', { name: 'Add funds' })).toBeVisible();

        await page.getByRole('spinbutton').fill('10');
        await page.getByRole('button', { name: 'Add funds' }).click();
        await page.waitForURL(/stripe\/\d+/, { timeout: 15000 });
        await expect(page.getByRole('heading', { name: 'Invoice payment' })).toBeVisible();

        await page.getByRole('radio', { name: /Visa-4242/i }).check();
        await page.getByRole('button', { name: 'Submit payment' }).click();
        await page.waitForURL(/cart\/complete_checkout/, { timeout: 15000 });

        await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
        await expect(page.getByText('You will receive a confirmation email shortly.')).toBeVisible();
    });

    test('3 - buy VPC', async ({ page }) => {
        await page.goto(`${BASE_URL}/#/my-services`);
        await expect(page).toHaveURL(/my-services/);

        await page.getByRole('button', { name: 'Buy VPC' }).click();
        await page.waitForURL(/store\/vpc/);
        await expect(page.getByRole('heading', { name: 'VPC' })).toBeVisible();

        await page.getByRole('checkbox', { name: /Terms of service/i }).check();
        await page.getByRole('button', { name: 'Create VPC' }).click();
        await page.waitForURL(/cart\/complete_checkout/, { timeout: 15000 });

        await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
        await expect(page.getByText('You will receive a confirmation email shortly.')).toBeVisible();
    });
});
