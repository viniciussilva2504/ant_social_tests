# ant.social — testes Cypress

Estes testes abrem o app Django que roda à parte, em `http://127.0.0.1:8000`.

## Subir o app

No repositório da API:

```powershell
cd C:\Users\vinic\Desktop\social_media_API
$env:DEBUG = "1"
.\.venv312\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Deixe esse terminal aberto. `http://127.0.0.1:8000/health/` deve responder `{"status":"ok","database":"ok"}`.

## Instalar e rodar

O Cypress 16 precisa do Node 22 ou mais novo. Neste computador use o Node 26.

```powershell
$env:PATH = "C:\Users\vinic\AppData\Roaming\fnm\node-versions\v26.13.0\installation;" + $env:PATH
cd C:\Users\vinic\Desktop\ant_social_Cypress_e2e
node -v
npm install
npm run cy:run:auth
```

`node -v` precisa mostrar `v26.13.0`. `npm run cy:run:smoke` roda o smoke. `npm run cy:open` abre o Cypress para escolher um teste e ver o browser.

A API de cadastro aceita 5 registros por minuto. O spec de autenticação usa esses 5. Rode o smoke e o auth com um minuto de intervalo, senão um `cy.createUser` volta 429.
