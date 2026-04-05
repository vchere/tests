import { test, expect } from '@playwright/test';

test('login', async ({ page }) => {
    await page.goto('https://dali.utv.st/client-area/#/login');

    await expect(page).toHaveURL(/login/);

    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password Show password', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeVisible();
    await page.getByRole('textbox', { name: 'Email' }).fill('vadyttestsek@bahnhof-ua.st');
    await page.getByRole('textbox', { name: 'Password Show password', exact: true }).fill('7880114qQ!');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.waitForURL('https://dali.utv.st/client-area/#/my-services');
    await page.pause()
});