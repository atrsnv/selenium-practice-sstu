import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Builder, By } from 'selenium-webdriver';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const PAGE_URL = pathToFileURL(
    path.join(import.meta.dirname, '..', 'app', 'counter.html')
).href;

describe('Счётчик', () => {
    let driver;


    before(async () => {
        driver = await new Builder().forBrowser('chrome').build();
    });


    after(async () => {
        await driver.quit();
    });


    beforeEach(async () => {
        await driver.get(PAGE_URL);
    });


    async function getCounter() { // получение текущего значения счётчика
        return await driver.findElement(By.id('counter')).getText();
    }


    it('у страницы правильный заголовок', async () => {
        const title = await driver.getTitle();
        assert.equal(title, 'Счётчик');
    });


    it('при открытии счётчик равен 0', async () => {
        assert.equal(await getCounter(), '0');
    });


    it('после трёх нажатий на плюс счётчик равен 3', async () => {
        const plus = await driver.findElement(By.id('plus'));

        for (let i = 0; i < 3; i++) {
            await plus.click();
        }

        assert.equal(await getCounter(), '3');
    });

    // Тест 4. Увеличение и уменьшение значения
    it('после двух увеличений и одного уменьшения счётчик равен 1', async () => {
        const plus = await driver.findElement(By.id('plus'));
        const minus = await driver.findElement(By.id('minus'));

        await plus.click();
        await plus.click();
        await minus.click();

        assert.equal(await getCounter(), '1');
    });

    // Тест 5. Проверка нижней границы
    it('при нажатии на минус счётчик не становится отрицательным', async () => {
        const minus = await driver.findElement(By.id('minus'));

        await minus.click();

        assert.equal(await getCounter(), '0');
    });

    // Тест 6. Сброс значения
    it('кнопка сброса возвращает счётчик к 0', async () => {
        const plus = await driver.findElement(By.id('plus'));
        const reset = await driver.findElement(By.id('reset'));

        for (let i = 0; i < 3; i++) {
            await plus.click();
        }

        await reset.click();

        assert.equal(await getCounter(), '0');
    });
});