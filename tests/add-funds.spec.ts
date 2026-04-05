import { test, expect } from '@playwright/test';

const TEST_EMAIL = 'CloudVad+auto1@bahnhof-ua.st';
const TEST_PASSWORD = '7880114qQ!';
const DEPOSIT_AMOUNT = '10';

test('add funds', async ({ page }) => {
    // Log in first
    await page.goto('https://dali.utv.st/client-area/#/login');
    await expect(page).toHaveURL(/login/);
    await page.getByRole('textbox', { name: 'Email' }).fill(TEST_EMAIL);
    await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await page.waitForURL('https://dali.utv.st/client-area/#/my-services');

    // Navigate to Add funds
    await page.goto('https://dali.utv.st/client-area/#/add-funds');
    await expect(page).toHaveURL(/add-funds/);
    await expect(page.getByRole('heading', { name: 'Add funds' })).toBeVisible();

    // Verify page info is visible
    await expect(page.getByText('Your current credit:')).toBeVisible();
    await expect(page.getByText('Minimum deposit:')).toBeVisible();

    // Select payment method (Credit Card is default)
    await expect(page.getByRole('combobox', { name: /payment method/i })).toBeVisible();

    // Set deposit amount
    await page.getByRole('spinbutton').fill(DEPOSIT_AMOUNT);

    // Submit — redirects to Invoice payment page at #/stripe/{id}
    await page.getByRole('button', { name: 'Add funds' }).click();
    await page.waitForURL(/stripe\/\d+/, { timeout: 15000 });
    await expect(page.getByRole('heading', { name: 'Invoice payment' })).toBeVisible();

    // Verify total due is shown
    await expect(page.getByText('Total due')).toBeVisible();

    // Select Visa-4242 card (should already be checked as default)
    await page.getByRole('radio', { name: /Visa-4242/i }).check();

    // Submit payment — redirects to #/cart/complete_checkout
    await page.getByRole('button', { name: 'Submit payment' }).click();
    await page.waitForURL(/cart\/complete_checkout/, { timeout: 15000 });

    // Verify success page
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByText('You will receive a confirmation email shortly.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue to client area' })).toBeVisible();
});
