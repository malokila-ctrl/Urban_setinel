# BACKEND_SPEC.md — API Node/Express + Prisma à coder hors Lovable

Le frontend de cette app fonctionne aujourd'hui avec un store Zustand
(localStorage). Pour le brancher sur votre vrai backend Node/Express + Prisma,
remplacez les appels aux stores par des appels HTTP au service décrit ci-dessous.

---

## 1. Stack cible (votre CDC)

- **Node.js** (LTS) + **Express**
- **Prisma ORM** + **PostgreSQL**
- **JWT** (access token court + refresh optionnel) via `jsonwebtoken`
- Hash de mot de passe : **bcrypt** (10 rounds)
- Validation : **zod**
- Architecture **MVC stricte** :
  ```
  src/
  ├── routes/        → Express Router (HTTP)
  ├── controllers/   → orchestre req/res, appelle services
  ├── services/      → logique métier
  ├── repositories/  → accès DB via Prisma
  ├── middlewares/   → auth, errors, validation
  ├── utils/         → JWT, bcrypt, classifier
  └── prisma/schema.prisma
  ```

---

## 2. Schéma Prisma

```prisma
// prisma/schema.prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql"; url = env("DATABASE_URL") }

enum Role { citoyen autorite admin }
enum IncidentType {
  accident
  inondation
  incendie
  manifestation
  panne_electrique
  embouteillage
  effondrement
  autre
}
enum Severity { faible moyenne elevee critique }
enum Status   { signale en_cours resolu rejete }

model User {
  id           String     @id @default(cuid())
  fullName     String
  email        String     @unique
  passwordHash String
  role         Role       @default(citoyen)
  createdAt    DateTime   @default(now())
  incidents    Incident[]
}

model Incident {
  id           String       @id @default(cuid())
  title        String
  description  String
  type         IncidentType
  severity     Severity
  status       Status       @default(signale)
  lat          Float
  lng          Float
  address      String?
  imageUrl     String?      // chemin vers fichier upload (multer/S3)
  reportedBy   User         @relation(fields: [reportedById], references: [id])
  reportedById String
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  @@index([type])
  @@index([status])
  @@index([createdAt])
}
```

---

## 3. Endpoints REST

Base URL : `/api/v1`

### Auth (public)

| Méthode | Route             | Body                                  | Réponse           |
|---------|-------------------|---------------------------------------|-------------------|
| POST    | `/auth/register`  | `{ fullName, email, password, role }` | `{ user, token }` |
| POST    | `/auth/login`     | `{ email, password }`                 | `{ user, token }` |
| GET     | `/auth/me`        | — (header `Authorization: Bearer …`)  | `{ user }`        |
| POST    | `/auth/logout`    | —                                     | `204`             |

### Incidents (auth requis)

| Méthode | Route                       | Rôle requis           | Description                               |
|---------|-----------------------------|------------------------|-------------------------------------------|
| GET     | `/incidents`                | tous                   | Liste filtrable `?type=&status=&q=`       |
| GET     | `/incidents/:id`            | tous                   | Détail                                    |
| POST    | `/incidents`                | tous                   | Création (multipart si image)             |
| PATCH   | `/incidents/:id`            | autorité ou propriétaire | Mise à jour (status, etc.)              |
| DELETE  | `/incidents/:id`            | admin ou propriétaire  | Suppression                               |
| GET     | `/incidents/stats`          | tous                   | KPIs dashboard                            |

### Users (admin)

| Méthode | Route             | Rôle  |
|---------|-------------------|-------|
| GET     | `/users`          | admin |
| PATCH   | `/users/:id/role` | admin |

---

## 4. Classification automatique

Le frontend embarque déjà la logique dans `src/services/classifier.ts`.
Côté backend, copiez la même fonction (mots-clés FR) dans
`server/src/services/classifier.ts` et appelez-la dans `IncidentService.create()`
avant l'`INSERT` Prisma. Cela garantit que le type/gravité sont calculés
côté serveur (source de vérité), pas côté client.

---

## 5. Brancher le frontend

Dans `src/services/api.ts` (à créer dans le frontend), remplacez le store par :

```ts
const API = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1";

export async function apiLogin(email: string, password: string) {
  const r = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!r.ok) throw new Error("Login failed");
  return r.json();
}
// … pareil pour register, list, create, etc.
```

Puis dans les stores Zustand `auth.ts` et `incidents.ts`, remplacez les
opérations locales (`set(...)`) par les appels `apiLogin/apiCreateIncident/…`.
La forme des données est **identique** au type `Incident` / `User` défini
dans `src/types/domain.ts`, donc aucun composant ne change.

---

## 6. Démarrage rapide du backend

```bash
mkdir crise-backend && cd crise-backend
npm init -y
npm i express cors zod jsonwebtoken bcrypt @prisma/client multer
npm i -D prisma typescript ts-node-dev @types/express @types/jsonwebtoken @types/bcrypt @types/multer @types/cors
npx prisma init
# coller le schéma ci-dessus dans prisma/schema.prisma
npx prisma migrate dev --name init
```

Variables d'env (`.env`) :
```
DATABASE_URL="postgresql://user:pass@localhost:5432/crise"
JWT_SECRET="change-me"
PORT=4000
```
