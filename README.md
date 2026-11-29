# selenium-practice-sstu 1
for uni
## Установка зависимостей
```bash
npm install
```



отдельный тест
```bash
node --test tests/counter.test.js
```

все тесты
```bash
npm test
```

отдельно html 

```bash
open -a "Google Chrome" app/index.html
```

# selenium-practice-sstu 2


Основной агент OpenCode поручил задачу субагенту `general`. Субагент через Playwright MCP открыл калькулятор в Chrome, ввёл числа, выбрал операцию, нажал `=` и прочитал текст на странице.




### Как повторить проверку

1. запустить локальный сервер и оставь терминал открытым.

   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1 --directory app
   ```

2. [калькулятор](http://127.0.0.1:8000/calculator.html). Для ручной проверки введи числа, выбери операцию и нажми `=`.
3. Во втором терминале, из корня проекта, добавь Playwright в OpenCode 2 и проверь подключение.

   ```bash
   npx --yes --package=@opencode/cli -- opencode mcp add playwright -- npx -y @playwright/mcp@latest --browser chrome --isolated
   npx --yes --package=@opencode/cli -- opencode mcp list
   ```

   ```bash
   npm install --prefix "$HOME/.local/share/selenium-playwright-mcp" @playwright/mcp@0.0.86
   command -v node
   printf '%s\n' "$HOME/.local/share/selenium-playwright-mcp/node_modules/@playwright/mcp/cli.js"
   ```

4. запууск open code

   ```bash
   npx --yes --package=@opencode/cli -- opencode
   ```

5. запрос

   > Поручи субагенту general проверить калькулятор по адресу http://127.0.0.1:8000/calculator.html через Playwright MCP. Пусть он выполнит 6 × 7 и 5 ÷ 0 в Chrome, нажмёт «=» в каждом случае и прочитает точный текст на странице. Для каждого сценария укажи ожидаемый и фактический результаты. Код проекта не меняй.
