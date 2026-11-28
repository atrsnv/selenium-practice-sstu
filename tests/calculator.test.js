import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Builder, By } from 'selenium-webdriver';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const PAGE_URL = pathToFileURL(
    path.join(import.meta.dirname, '..', 'app', 'calculator.html')
).href;

describe('Калькулятор', () => {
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


    async function calculate(a, op, b) { // функц для проверки логиги вычисления из calculator.html
        await driver.findElement(By.id('a')).sendKeys(a);

        await driver.findElement(
            By.css(`#op option[value="${op}"]`) // для быстрой смены действия (умн/дел/выч/слож)
        ).click();

        if (b !== '') {
            await driver.findElement(By.id('b')).sendKeys(b);
        }

        await driver.findElement(By.id('calc')).click();

        return await driver.findElement(By.id('result')).getText();
    }


    it('сложение 2 и 3 даёт 5', async () => {
        assert.equal(await calculate('2', '+', '3'), '5');
    });

    // Тест 2. Вычитание
    it('вычитание 4 из 10 даёт 6', async () => {
        assert.equal(await calculate('10', '-', '4'), '6');
    });

    // Тест 3. Умножение
    it('умножение 6 на 7 даёт 42', async () => {
        assert.equal(await calculate('6', '*', '7'), '42');
    });

    // Тест 4. Деление
    it('деление 8 на 2 даёт 4', async () => {
        assert.equal(await calculate('8', '/', '2'), '4');
    });

    // Тест 5. Деление на ноль
    it('деление на ноль вызывает ошибку', async () => {
        assert.equal(
            await calculate('5', '/', '0'),
            'Ошибка: деление на ноль'
        );
    });

    // Тест 6. Пустое поле
    it('пустое второе поле вызывает ошибку', async () => {
        assert.equal(
            await calculate('5', '+', ''),
            'Введите оба числа'
        );
    });

    // Тест 7. Отрицательные числа
    it('сложение -5 и 2 даёт -3', async () => {
        assert.equal(await calculate('-5', '+', '2'), '-3');
    });
});