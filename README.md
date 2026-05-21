# Nexus — Plateforme de Collaboration d'Équipe

Stack **MERN** (MongoDB, Express, React, Node.js) avec **Docker**, authentification **JWT**, **RBAC**, tableau **Kanban** et design **Glassmorphism**.

## Démarrage rapide

```bash
docker-compose up --build
```

| Service   | URL                          |
|-----------|------------------------------|
| Frontend  | http://localhost:3000        |
| API       | http://localhost:5000/api    |
| MongoDB   | localhost:27017              |

## Comptes de démonstration (après seed)

| Email            | Mot de passe | Rôle          |
|------------------|--------------|---------------|
| admin@nexus.io   | admin123     | admin         |
| lead@nexus.io    | lead123      | team_lead     |
| dev@nexus.io     | dev123       | collaborator  |

## Structure du projet

```
├── docker-compose.yml
├── backend/
│   ├── server.js
│   ├── models/       User, Team, Project, Task
│   ├── routes/       auth, teams, projects, tasks
│   ├── middleware/   JWT + RBAC
│   └── scripts/seed.js
└── frontend/
    └── src/
        ├── App.js
        ├── components/  Sidebar, Dashboard, KanbanBoard
        └── context/     Auth, Theme (dark mode)
```

## Développement local (sans Docker)

**Backend :**
```bash
cd backend && npm install
# MONGO_URI=mongodb://localhost:27017/nexus
npm start
```

**Frontend :**
```bash
cd frontend && npm install
# REACT_APP_API_URL=http://localhost:5000/api
npm start
```

## Rôles RBAC

- **admin** — Accès complet
- **team_lead** — Création projets / tâches, gestion équipe
- **collaborator** — Consultation et mise à jour de ses tâches assignées
