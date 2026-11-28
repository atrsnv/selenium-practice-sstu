import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Builder, By, Key } from 'selenium-webdriver';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const PAGE_URL = pathToFileURL(
    path.join(import.meta.dirname, '..', 'app', 'todo.html')
).href;

describe('Список дел', () => {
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


    async function addTask(text) { // вспомогательная функц для селеиниума -> добавление задачи в список дел
        if (text !== '') {
            await driver.findElement(By.id('new-task')).sendKeys(text);
        }

        await driver.findElement(By.id('add-btn')).click();
    }


    async function getTasks() { // 
        return await driver.findElements(By.css('#task-list li'));
    }

    // Получение текста счётчика
    async function getCount() {
        return await driver.findElement(By.id('count')).getText();
    }

    it('при открытии список пуст и счётчик равен 0', async () => {
        const items = await getTasks();

        assert.equal(items.length, 0);
        assert.equal(await getCount(), 'Задач: 0');
    });

    it('задача добавляется с правильным текстом', async () => {
        await addTask('Купить хлеб');

        const items = await getTasks();

        assert.equal(items.length, 1);

        const text = await items[0]
            .findElement(By.css('.text')).getText();

        assert.equal(text, 'Купить хлеб');
    });


    it('после добавления задачи поле ввода очищается', async () => {
        await addTask('Купить хлеб');

        const input = await driver.findElement(By.id('new-task'));

        assert.equal(await input.getAttribute('value'), '');
    });


    it('после добавления трёх задач счётчик равен 3', async () => {
        await addTask('Купить хлеб');
        await addTask('Сделать уроки');
        await addTask('Пойти в зал');

        const items = await getTasks();

        assert.equal(items.length, 3);
        assert.equal(await getCount(), 'Задач: 3');
    });


    it('удаление второй задачи оставляет две другие задачи', async () => {
        await addTask('Купить хлеб');
        await addTask('Сделать уроки');
        await addTask('Пойти в зал');

        const items = await getTasks();

        await items[1].findElement(By.css('.delete')).click();

        const remaining = await getTasks();
        const texts = [];

        for (const item of remaining) {
            texts.push(
                await item.findElement(By.css('.text')).getText()
            );
        }

        assert.equal(remaining.length, 2);
        assert.ok(!texts.includes('Сделать уроки'));
        assert.deepEqual(texts, ['Купить хлеб', 'Пойти в зал']);
        assert.equal(await getCount(), 'Задач: 2');
    });

    // Тест 6. Пустые задачи
    it('пустые строки и пробелы не добавляются', async () => {
        await addTask('');

        assert.equal((await getTasks()).length, 0);

        await addTask('   ');

        assert.equal((await getTasks()).length, 0);
        assert.equal(await getCount(), 'Задач: 0');
    });


    it('задачу можно добавить клавишей Enter', async () => {
        await driver.findElement(By.id('new-task'))
            .sendKeys('Сделать уроки', Key.ENTER);

        const items = await getTasks();

        assert.equal(items.length, 1);

        assert.equal(
            await items[0].findElement(By.css('.text')).getText(),
            'Сделать уроки'
        );
    });
});