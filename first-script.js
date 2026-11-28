import { Builder, By, until } from 'selenium-webdriver';
import { pathToFileURL } from 'node:url';
import path from 'node:path';


const pageUrl = pathToFileURL(
    path.join(import.meta.dirname, 'app', 'index.html')
).href;


const driver = await new Builder().forBrowser('chrome').build();

try {
    await driver.get(pageUrl);
    console.log('Заголовок страницы:', await driver.getTitle());


    await driver.findElement(By.id('username')).sendKeys('student');
    await driver.findElement(By.id('password')).sendKeys('12345');

    await driver.findElement(By.id('login-btn')).click();


    const message = await driver.findElement(By.id('message')); // жду появления сообщения на странице
    await driver.wait(until.elementIsVisible(message), 3000);
    console.log('Сообщение на странице:', await message.getText());


    await driver.sleep(2000); // пауза для ожидания
} finally {
    await driver.quit();
}