import { test, expect } from '@playwright/test';

test.describe.serial('user onboarding flow', () => {
    test.skip(({ browserName }) => browserName !== 'chromium',
        'Stripe payment iframes require Chromium');

    const email = 'CloudVad+auto1@bahnhof-ua.st';
    const password = '7880114qQ!';
    const cvv = process.env.TEST_CVV ?? '123';

    test('1 - login', async ({ page }) => {
        await page.goto('https://dali.utv.st/client-area/#/login');
        await expect(page).toHaveURL(/login/);
        await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();

        await page.getByRole('textbox', { name: 'Email' }).fill(email);
        await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(password);
        await page.getByRole('button', { name: 'Log in', exact: true }).click();
        await page.waitForURL('https://dali.utv.st/client-area/#/my-services');
    });

    test('2 - add payment method', async ({ page }) => {
        await page.goto('https://dali.utv.st/client-area/#/login');
        await page.getByRole('textbox', { name: 'Email' }).fill(email);
        await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(password);
        await page.getByRole('button', { name: 'Log in', exact: true }).click();
        await page.waitForURL('https://dali.utv.st/client-area/#/my-services');

        await page.goto('https://dali.utv.st/client-area/#/paymentmethods');
        await expect(page.getByRole('heading', { name: 'Payment methods' })).toBeVisible();

        await page.getByRole('button', { name: 'Add new credit card' }).click();
        await expect(page.getByRole('heading', { name: 'Add credit card' })).toBeVisible();

        await page.locator('iframe').nth(0).contentFrame().getByPlaceholder('1234 1234 1234 1234').fill('4242 4242 4242 4242');
        await page.locator('iframe').nth(2).contentFrame().getByPlaceholder('MM / YY').fill('12/26');
        // Locate CVC iframe via the ARIA region — avoids fragile nth() indexing since Stripe
        // injects additional iframes (e.g. Link, fraud detection) that can shift the global index.
        const cvcField = page.getByRole('region', { name: 'Add credit card' })
            .locator('iframe').last().contentFrame().getByPlaceholder('CVC');
        await expect(cvcField).toBeVisible();
        await cvcField.click();
        await cvcField.pressSequentially(cvv);
        await page.getByRole('textbox', { name: 'Card description' }).fill('Test Card');

        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page).toHaveURL(/paymentmethods/, { timeout: 15000 });
        await expect(page.getByText('Payment method added successfully')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Visa-4242')).toBeVisible({ timeout: 15000 });
    });

    test('3 - add funds', async ({ page }) => {
        await page.goto('https://dali.utv.st/client-area/#/login');
        await page.getByRole('textbox', { name: 'Email' }).fill(email);
        await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(password);
        await page.getByRole('button', { name: 'Log in', exact: true }).click();
        await page.waitForURL('https://dali.utv.st/client-area/#/my-services');

        await page.goto('https://dali.utv.st/client-area/#/add-funds');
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

    test('4 - buy VPC', async ({ page }) => {
        await page.goto('https://dali.utv.st/client-area/#/login');
        await page.getByRole('textbox', { name: 'Email' }).fill(email);
        await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill(password);
        await page.getByRole('button', { name: 'Log in', exact: true }).click();
        await page.waitForURL('https://dali.utv.st/client-area/#/my-services');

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
