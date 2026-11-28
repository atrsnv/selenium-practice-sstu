import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Builder, By } from 'selenium-webdriver';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const PAGE_URL = pathToFileURL(
    path.join(import.meta.dirname, '..', 'app', 'register.html')
).href;

describe('Форма регистрации', () => {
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

    async function fillForm(name, email, age, city) { // заполнение формы рег (имитация ввода данных пользователем)
        if (name !== '') {
            await driver.findElement(By.id('name')).sendKeys(name);
        }

        if (email !== '') {
            await driver.findElement(By.id('email')).sendKeys(email);
        }

        if (age !== '') {
            await driver.findElement(By.id('age')).sendKeys(age);
        }

        if (city !== '') {
            await driver.findElement(
                By.css(`#city option[value="${city}"]`)
            ).click();
        }
    }


    async function submitForm() { // установка галки и нажатие кнопки регистрации
        const agree = await driver.findElement(By.id('agree'));

        if (!(await agree.isSelected())) {
            await agree.click();
        }

        await driver.findElement(By.id('submit')).click();
    }


    async function getErrors() { // получение массива с ошибками
        const elements = await driver.findElements(
            By.css('#errors li')
        );

        const errors = [];

        for (const element of elements) {
            errors.push(await element.getText());
        }

        return errors;
    }


    it('при открытии чекбокс не отмечен и кнопка заблокирована', async () => {
        const agree = await driver.findElement(By.id('agree'));
        const submit = await driver.findElement(By.id('submit'));

        assert.equal(await agree.isSelected(), false);
        assert.equal(await submit.isEnabled(), false);
    });


    it('чекбокс управляет доступностью кнопки регистрации', async () => {
        const agree = await driver.findElement(By.id('agree'));
        const submit = await driver.findElement(By.id('submit'));

        await agree.click();

        assert.equal(await agree.isSelected(), true);
        assert.equal(await submit.isEnabled(), true);

        await agree.click();

        assert.equal(await agree.isSelected(), false);
        assert.equal(await submit.isEnabled(), false);
    });

    
    it('корректные данные приводят к успешной регистрации', async () => {
        await fillForm('Иван', 'ivan@mail.ru', '15', 'kazan');
        await submitForm();

        const result = await driver.findElement(By.id('result')).getText();

        assert.equal(result, 'Регистрация успешна: Иван, Казань');
        assert.equal((await getErrors()).length, 0);
    });


    it('пустая форма вызывает четыре ошибки', async () => {
        await submitForm();

        const errors = await getErrors();

        assert.equal(errors.length, 4);
    });


    it('email без символа @ вызывает одну ошибку', async () => {
        await fillForm('Иван', 'ivanmail.ru', '15', 'kazan');
        await submitForm();

        const errors = await getErrors();

        assert.equal(errors.length, 1);
        assert.equal(errors[0], 'Некорректный email');
    });


    it('возраст 13 вызывает ошибку, а 14 допускается', async () => {
        await fillForm('Иван', 'ivan@mail.ru', '13', 'kazan');
        await submitForm();

        assert.deepEqual(
            await getErrors(),
            ['Возраст должен быть от 14 до 100']
        );

        const age = await driver.findElement(By.id('age'));

        await age.clear();
        await age.sendKeys('14');

        await submitForm();

        assert.equal((await getErrors()).length, 0);

        const result = await driver.findElement(By.id('result')).getText();

        assert.equal(result, 'Регистрация успешна: Иван, Казань');
    });


    it('имя из одной буквы вызывает ошибку', async () => {
        await fillForm('И', 'ivan@mail.ru', '15', 'kazan');
        await submitForm();

        const errors = await getErrors();

        assert.equal(errors.length, 1);
        assert.equal(errors[0], 'Имя должно быть не короче 2 символов');
    });
});