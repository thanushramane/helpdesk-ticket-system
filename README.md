# HelpDesk Pro — IT support tickets (JavaScript edition)

AI-assisted learning portfolio for CDA internships. React, HTML, CSS, JavaScript, Node.js, Express and JSON file storage.

## Features
Register and sign in, create tickets, search/filter, view dashboard totals, post comments. Requesters can access only their own tickets. Support users can see all tickets and change status/priority. Passwords are salted and hashed using Node's scrypt; sessions use random HttpOnly SameSite cookies and expire after eight hours or server restart. Mutation requests require a custom header and no CORS is enabled.

## Run locally (Node.js 22+)
```bash
npm ci
npm test
npm run build
npm start
```
Open http://localhost:3001. Register a requester through the interface. To add a support account, **stop the server first**, run the following in Bash, then restart the server:
```bash
read -rsp 'Staff password (12+ characters): ' PW; echo
printf '%s\n' "$PW" | node server/create-staff.js support
unset PW
```
Sign in with the username support and your chosen password. No default credentials exist. Docker: docker compose up --build; a named volume retains the data. Use a single process only, and stop it before using the staff creation script. For hot reload run npm run server and npm run dev in separate terminals.

## Architecture
React → Express REST API → data/store.json. Authentication endpoints: /api/register, /api/login, /api/logout and /api/me. Ticket endpoints: GET/POST /api/tickets, PUT /api/tickets/:id (staff only), POST /api/tickets/:id/comments. Server-side checks enforce ownership and role permissions. The JSON file retains users, hashed passwords, tickets and comments. Sessions are memory-only. This is a local learning demo: no production rate-limiting, account recovery, shared-storage coordination or monitoring. Do not expose it directly on the internet. GitHub Pages cannot host the Node backend.

## Français
HelpDesk Pro gère les tickets informatiques avec React et Node.js. Inscription, connexion, création de tickets, filtres et commentaires. Les demandeurs ne voient que leurs tickets ; l'équipe support peut modifier les statuts et priorités. Les données sont sauvegardées dans un fichier JSON, les mots de passe hachés avec scrypt. Exécuter npm ci, npm test, npm run build puis npm start ; ouvrir http://localhost:3001. Voir les commandes ci-dessus pour créer un compte support. Démonstration locale, non destinée à la production. L'ancienne version Django/SQLite reste dans l'historique Git.
