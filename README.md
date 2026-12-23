# HelpDesk Pro — IT ticket management
A Django, SQLite and Bootstrap 5 application for IT support requests. AI-assisted implementation for learning and interview preparation.

## Features
- Register, sign in, sign out, create/view tickets, search and filter the queue.
- Requesters access only their own tickets; staff see all tickets and update status/priority.
- Ticket conversation, status dashboard and administrative UI.
- Django session authentication, CSRF protection, password validation and server-side authorization.

## Run locally (Python 3.12+)
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py test
python manage.py runserver
```
Open http://127.0.0.1:8000. Register a requester account, create a ticket, then sign in as the superuser to update its status. Use /admin/ to manage users. No account or password is preconfigured. Docker alternative: `docker compose up --build`; create a staff account with `docker compose exec app python manage.py createsuperuser`.

## Data model
User owns many Tickets; Tickets have many Comments; each Comment has one author. A requester's query is scoped to the current user, even for direct ticket URLs. Staff access is checked on the server before status changes. Tests verify login, creation, comments, cross-user isolation, staff permissions and invalid inputs.

## Français
HelpDesk Pro est une application de gestion des tickets informatiques. Un utilisateur peut créer et consulter ses propres tickets et ajouter des commentaires. L'équipe support peut consulter tous les tickets et modifier leur statut/priorité. Le projet utilise Django, SQLite, Bootstrap 5, des formulaires sécurisés et un contrôle d'accès côté serveur. Les commandes ci-dessus permettent de démarrer et de tester le projet.

## Limitations
Local development/demo only; Docker uses Django's development server bound to localhost. Do not expose it directly on the internet. Production would require HTTPS, secure secrets, secure cookies, a production WSGI server, rate limiting, backups and deployment review. Bootstrap 5 is loaded using a pinned CDN stylesheet with integrity verification; custom responsive CSS keeps the interface usable offline.
