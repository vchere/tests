import { test, expect, Page } from '@playwright/test';

// Update these with the account created during registration
const TEST_EMAIL = 'CloudVad+u3103@bahnhof-ua.st';
const TEST_PASSWORD = '7880114qQ!';
// Fixed fallback ensures reproducible test runs; override via TEST_CVV env var if needed
const TEST_CVV = process.env.TEST_CVV ?? '123';

// Login + form fill + Stripe processing + cleanup needs more than the default 30s
test.setTimeout(150000);

async function deleteAllTestCards(page: Page) {
    const overlay = page.locator('.overlay');
    // The delete control is the last icon-orange div inside the row's actions group.
    // force:true bypasses any overlay that may intercept pointer events.
    const cardRows = page.locator('tr[role="row"]').filter({ hasText: 'Test Card' });
    while (await cardRows.count() > 0) {
        await cardRows.first().locator('.icon-orange').last().click({ force: true });
        // Confirmation overlay appears with [Cancel, Delete] — click the last button to confirm
        if (await overlay.isVisible({ timeout: 2000 }).catch(() => false)) {
            await overlay.getByRole('button').last().click();
            await overlay.waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
        }
        // Wait for the row to disappear before checking the count again
        await cardRows.first().waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
    }
}

test.beforeEach(async ({ page }) => {
    await page.goto('https://dali.utv.st/client-area/#/login');
    await expect(page).toHaveURL(/login/);
    await page.getByRole('textbox', { name: 'Email' }).fill(TEST_EMAIL);
    await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await page.waitForURL('https://dali.utv.st/client-area/#/my-services');
    // Clean up any leftover test cards so the account never hits the card limit
    await page.goto('https://dali.utv.st/client-area/#/paymentmethods');
    await deleteAllTestCards(page);
});

test.afterEach(async ({ page }) => {
    await page.goto('https://dali.utv.st/client-area/#/paymentmethods');
    await deleteAllTestCards(page);
});

test('add credit card payment method', async ({ page }) => {
    // Navigate to payment methods
    await page.goto('https://dali.utv.st/client-area/#/paymentmethods');
    await expect(page).toHaveURL(/paymentmethods/);
    await expect(page.getByRole('heading', { name: 'Payment methods' })).toBeVisible();

    // Click Add credit card — form appears inline on the same page
    const addCardButton = page.getByRole('button', { name: 'Add new credit card' });
    await expect(addCardButton).toBeEnabled({ timeout: 5000 });
    await addCardButton.click();
    await expect(page.getByRole('heading', { name: 'Add credit card' })).toBeVisible();

    // Fill in card details — each field is in its own Stripe iframe.
    // Stripe sets stable title attributes on each iframe; using them avoids fragile
    // nth() indexing that breaks when Stripe injects additional iframes (Link, fraud detection, etc.)
    const cardRegion = page.getByRole('region', { name: 'Add credit card' });
    await cardRegion.locator('iframe[title="Secure card number input frame"]').contentFrame().getByPlaceholder('1234 1234 1234 1234').fill('4242 4242 4242 4242');
    await cardRegion.locator('iframe[title="Secure expiration date input frame"]').contentFrame().getByPlaceholder('MM / YY').fill('12/26');
    const cvcField = cardRegion.locator('iframe[title="Secure CVC input frame"]').contentFrame().getByPlaceholder('CVC');
    await expect(cvcField).toBeVisible();
    await cvcField.click();
    await cvcField.pressSequentially(TEST_CVV);
    await page.getByRole('textbox', { name: 'Card description' }).fill('Test Card');

    // Submit
    await page.getByRole('button', { name: 'Save' }).click();

    // Verify redirect back to payment methods
    await expect(page).toHaveURL(/paymentmethods/, { timeout: 15000 });

    // Verify success toast message
    await expect(page.getByText('Payment method added successfully')).toBeVisible({ timeout: 15000 });

    // Verify card appears in the list
    await expect(page.getByText('Visa-4242').first()).toBeVisible({ timeout: 15000 });
});
