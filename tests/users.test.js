import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Builder, By, until } from 'selenium-webdriver';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const PAGE_URL = pathToFileURL(
    path.join(import.meta.dirname, '..', 'app', 'users.html')
).href;

describe('Пользователи', () => {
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


    async function loadUsers() { // имитация нажатия кнопки + щагрухка таблицы
        await driver.findElement(By.id('load')).click();

        const table = await driver.findElement(By.id('users'));

        await driver.wait(
            until.elementIsVisible(table), 5000
        );
    }


    async function getRows() { // получение массива строк таблицы
        return await driver.findElements(
            By.css('#users tbody tr')
        );
    }


    it('при открытии таблица, загрузчик и окно скрыты', async () => { // начальное состояние
        const table = await driver.findElement(By.id('users'));
        const loader = await driver.findElement(By.id('loader'));
        const modal = await driver.findElement(By.id('modal'));

        assert.equal(await table.isDisplayed(), false);
        assert.equal(await loader.isDisplayed(), false);
        assert.equal(await modal.isDisplayed(), false);
    });

    
    it('во время загрузки виден загрузчик и кнопка заблокирована', async () => { // состояние во время
        const loadBtn = await driver.findElement(By.id('load'));
        const loader = await driver.findElement(By.id('loader'));

        await loadBtn.click();

        await driver.wait(
            until.elementIsVisible(loader), 5000
        );

        assert.equal(await loader.getText(), 'Загрузка...');
        assert.equal(await loadBtn.isEnabled(), false);
    });



    it('после загрузки в таблице три строки', async () => { // количество пользователей
        await loadUsers();

        const rows = await getRows();

        assert.equal(rows.length, 3);
    });


    it('первый пользователь Анна с ролью Тестировщик', async () => { // содержимое первой строки
        await loadUsers();

        const rows = await getRows();

        const cells = await rows[0].findElements(
            By.css('td')
        );

        assert.equal(await cells[0].getText(), 'Анна');
        assert.equal(await cells[1].getText(), 'Тестировщик');
    });


    it('после загрузки загрузчик скрыт и кнопка активна', async () => {
        await loadUsers();

        const loader = await driver.findElement(By.id('loader'));
        const loadBtn = await driver.findElement(By.id('load'));

        await driver.wait(
            until.elementIsNotVisible(loader), 5000
        );

        await driver.wait(
            until.elementIsEnabled(loadBtn), 5000
        );

        assert.equal(await loader.isDisplayed(), false);
        assert.equal(await loadBtn.isEnabled(), true);
    });


    it('кнопка О программе открывает модальное окно', async () => { // октрытие модального окна
        await driver.findElement(By.id('open-modal')).click();

        const modal = await driver.findElement(By.id('modal'));

        await driver.wait(
            until.elementIsVisible(modal), 5000
        );

        const text = await driver.findElement(
            By.id('modal-text')
        ).getText();

        assert.equal(await modal.isDisplayed(), true);
        assert.ok(text.includes('Версия 1.0'));
    });





    it('кнопка Закрыть скрывает модальное окно', async () => { // закрытие модального окна
        await driver.findElement(By.id('open-modal')).click();

        const modal = await driver.findElement(By.id('modal'));

        await driver.wait(
            until.elementIsVisible(modal), 5000
        );

        await driver.findElement(By.id('close-modal')).click();

        await driver.wait(
            until.elementIsNotVisible(modal), 5000
        );

        assert.equal(await modal.isDisplayed(), false);
    });


    it('повторная загрузка не дублирует пользователей', async () => {
        await loadUsers();

        assert.equal((await getRows()).length, 3);

        await loadUsers();

        assert.equal((await getRows()).length, 3);
    });
});