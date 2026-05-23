# Backend — Crise Urbaine Madagascar 2035

API Node/Express/Prisma/**MySQL 8** avec authentification JWT et hiérarchie de rôles stricte.

## Hiérarchie des rôles

```
👑 SUPER_ADMIN  ← seul à gérer les utilisateurs (créé via seed uniquement)
🛠️  ADMIN
🏢 AUTORITE
👤 CITIZEN     ← rôle par défaut de toute inscription publique
```

## Sécurité — règles appliquées

- **Inscription publique forcée à `CITIZEN`** : le schéma Zod est `.strict()`, tout champ supplémentaire (notamment `role`) est **rejeté** avec un 400.
- **SUPER_ADMIN unique**, créé uniquement par `npm run seed`. Le seed refuse d'en créer un second.
- **Mot de passe fort obligatoire** pour le SUPER_ADMIN : ≥12 caractères, majuscule + minuscule + chiffre + symbole.
- **Mots de passe utilisateurs** : ≥8 caractères avec lettre + chiffre, hashés bcrypt (cost 12).
- **JWT** signé HS256, embarque `{ userId, role }`.
- **Validation Zod** sur tous les corps de requête.
- **`requireAuth`** : vérifie le token + recharge l'utilisateur depuis la DB (compte désactivé / supprimé immédiatement rejeté).
- **`checkRole([...])`** : 403 si rôle non autorisé.
- **Rate limit** : 200 req/min global, 20 req/min sur `/api/auth`.
- **Helmet** + CORS configuré.
- **Pas d'énumération d'utilisateurs** : login renvoie le même 401 pour "email inconnu" et "mot de passe faux".
- **Protections SUPER_ADMIN** :
  - ne peut être ni supprimé, ni désactivé, ni rétrogradé (par personne)
  - ne peut pas se supprimer / se désactiver lui-même
  - aucun endpoint ne permet de **promouvoir** quelqu'un à SUPER_ADMIN
- **Logs de sécurité** structurés (JSON) pour `LOGIN_SUCCESS/FAILED`, `REGISTER`, `ROLE_CHANGED`, `USER_DELETED`, et toutes les tentatives refusées.

## Installation

Prérequis : Node.js ≥ 18 et **MySQL 8** en local (ou Docker).

```bash
# 1. Créer la base MySQL
mysql -u root -p -e "CREATE DATABASE urban_sentinel CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Backend
  cd server
  cp .env.example .env          # remplir DATABASE_URL (mysql://...), JWT_SECRET, ADMIN_*
  npm install
  npx prisma migrate dev --name init
  npm run seed                  # crée le SUPER_ADMIN unique
  npm run dev
```

API disponible sur `http://localhost:4000`.

## Endpoints

Toutes les réponses suivent `{ success: boolean, data?: ..., error?: string }`.

### Auth (public)

| Méthode | Route                | Description                                                     |
| ------- | -------------------- | --------------------------------------------------------------- |
| POST    | `/api/auth/register` | Crée un **CITIZEN** uniquement (toute clé `role` envoyée → 400) |
| POST    | `/api/auth/login`    | Retourne `{ user, token }`                                      |
| GET     | `/api/auth/me`       | Utilisateur courant (authentifié)                               |

### Users — **SUPER_ADMIN uniquement**

| Méthode | Route                   | Description                                                  |
| ------- | ----------------------- | ------------------------------------------------------------ |
| GET     | `/api/users`            | Liste tous les utilisateurs                                  |
| PATCH   | `/api/users/:id/role`   | Attribue `ADMIN`/`AUTORITE`/`CITIZEN` (jamais `SUPER_ADMIN`) |
| PATCH   | `/api/users/:id/active` | Active / désactive (sauf SUPER_ADMIN)                        |
| DELETE  | `/api/users/:id`        | Supprime (sauf soi-même et sauf SUPER_ADMIN)                 |

### Incidents

| Méthode | Route                           | Auth                       | Description                                      |
| ------- | ------------------------------- | -------------------------- | ------------------------------------------------ |
| GET     | `/api/incidents`                | public                     | Liste filtrable (`?status`, `?type`, `?q`)       |
| GET     | `/api/incidents/:id`            | public                     | Détail + commentaires                            |
| POST    | `/api/incidents`                | auth                       | Création **multipart/form-data** (champ `image`) |
| PUT     | `/api/incidents/:id`            | auth                       | Modification (propriétaire ou ADMIN/SUPER_ADMIN) |
| PATCH   | `/api/incidents/:id/status`     | ADMIN/AUTORITE/SUPER_ADMIN | Change le statut + notifie l'auteur              |
| DELETE  | `/api/incidents/:id`            | auth                       | Suppression (propriétaire ou ADMIN/SUPER_ADMIN)  |
| GET     | `/api/incidents/stats/overview` | ADMIN+                     | Statistiques agrégées (dashboard)                |

### Commentaires

| Méthode | Route               | Description                                |
| ------- | ------------------- | ------------------------------------------ |
| POST    | `/api/comments`     | Ajoute un commentaire à un incident (auth) |
| DELETE  | `/api/comments/:id` | Supprime (auteur ou ADMIN/SUPER_ADMIN)     |

### Notifications

| Méthode | Route                         | Description                             |
| ------- | ----------------------------- | --------------------------------------- |
| GET     | `/api/notifications`          | Notifications de l'utilisateur connecté |
| PATCH   | `/api/notifications/:id/read` | Marquer comme lue                       |
| POST    | `/api/notifications/read-all` | Tout marquer comme lu                   |

### Upload images

Stockées dans `server/uploads/` (créé automatiquement), servies sur
`/uploads/<filename>`. Formats : JPG, PNG, WEBP, GIF — taille max **5 Mo**.

### Exemples cURL

```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@crise.mg","password":"ChangeMe!Now#2035"}'

# Créer un incident avec image
curl -X POST http://localhost:4000/api/incidents \
  -H "Authorization: Bearer <token>" \
  -F "title=Inondation Analakely" \
  -F "description=Route submergée après les pluies" \
  -F "type=INONDATION" -F "severity=ELEVEE" \
  -F "lat=-18.91" -F "lng=47.52" \
  -F "image=@./photo.jpg"
```

## Branchement Frontend

Un client `axios` prêt à l'emploi est exposé dans `src/services/api.ts`
(`authApi`, `incidentsApi`, `notificationsApi`, `commentsApi`). Pointez-le
sur le backend avec :

```bash
echo "VITE_API_URL=http://localhost:4000" >> .env.local
```
