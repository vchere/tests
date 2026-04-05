import { test, expect } from '@playwright/test';

const TEST_EMAIL = 'CloudVad+auto1@bahnhof-ua.st';
const TEST_PASSWORD = '7880114qQ!';

test('buy VPC', async ({ page }) => {
    // Log in
    await page.goto('https://dali.utv.st/client-area/#/login');
    await page.getByRole('textbox', { name: 'Email' }).fill(TEST_EMAIL);
    await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await page.waitForURL('https://dali.utv.st/client-area/#/my-services');

    // Click Buy VPC
    await page.getByRole('button', { name: 'Buy VPC' }).click();
    await page.waitForURL(/store\/vpc/);
    await expect(page.getByRole('heading', { name: 'VPC' })).toBeVisible();

    // Accept Terms of Service and create
    await page.getByRole('checkbox', { name: /Terms of service/i }).check();
    await page.getByRole('button', { name: 'Create VPC' }).click();
    await page.waitForURL(/cart\/complete_checkout/, { timeout: 15000 });

    // Verify success page
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByText('You will receive a confirmation email shortly.')).toBeVisible();
});
