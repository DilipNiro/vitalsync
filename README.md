# VitalSync – Suivi médical et sportif

Application de suivi médical et sportif développée chez **VitalSync**. Ce dépôt contient
l'intégralité de la chaîne DevOps : conteneurisation Docker, pipeline CI/CD et manifestes
Kubernetes.

---

## Architecture

```
                        ┌─────────────────────────────────────────────┐
                        │              Docker / Kubernetes             │
                        │                                              │
  Utilisateur ──HTTP──▶ │  [Nginx:80]  ──/api/*──▶  [Node.js:3000]  │
                        │   Frontend                  Backend API      │
                        │                                  │           │
                        │                         [PostgreSQL:5432]   │
                        │                           Base de données    │
                        └─────────────────────────────────────────────┘
```

| Service    | Technologie       | Port interne |
|------------|-------------------|-------------|
| Frontend   | Nginx + HTML      | 80          |
| Backend    | Node.js / Express | 3000        |
| Database   | PostgreSQL 16     | 5432        |

---

## Prérequis

| Outil          | Version minimale |
|----------------|-----------------|
| Docker         | 24.x            |
| Docker Compose | v2.x            |
| Git            | 2.x             |
| Node.js        | 20.x (dev)      |

---

## Lancer l'application en local

```bash
# 1. Cloner le dépôt
git clone https://github.com/YOUR_USERNAME/vitalsync.git
cd vitalsync

# 2. Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos valeurs réelles

# 3. Démarrer tous les services
docker compose up -d --build

# 4. Vérifier que tout tourne
docker compose ps
docker compose logs -f

# 5. Tester le back-end
curl http://localhost:3000/health
# {"status":"ok","timestamp":"..."}

# Accéder au frontend
open http://localhost
```

---

## Pipeline CI/CD (GitHub Actions)

La pipeline se déclenche automatiquement :
- **Push sur `develop`** → lint + tests + build Docker
- **Pull Request vers `main`** → lint + tests + build + déploiement staging

```
push/PR
   │
   ▼
┌──────────────┐    ┌─────────────────┐    ┌──────────────────┐
│ Lint & Tests │───▶│  Build & Push   │───▶│ Deploy Staging   │
│  (ESLint +   │    │  Docker images  │    │ (docker-compose) │
│    Jest)     │    │  (SHA + latest) │    │ + health check   │
└──────────────┘    └─────────────────┘    └──────────────────┘
```

### Secrets à configurer dans GitHub

| Secret              | Rôle                               |
|---------------------|------------------------------------|
| `DOCKER_USERNAME`   | Identifiant Docker Hub             |
| `DOCKER_TOKEN`      | Token d'accès Docker Hub (lecture/écriture) |
| `POSTGRES_USER`     | Utilisateur PostgreSQL staging     |
| `POSTGRES_PASSWORD` | Mot de passe PostgreSQL staging    |
| `POSTGRES_DB`       | Nom de la base staging             |
| `DATABASE_URL`      | URL complète de connexion          |

---

## Choix techniques et justifications

### Pourquoi Docker multi-stage pour le back-end ?
Le stage `builder` installe toutes les dépendances (y compris devDependencies comme Jest)
et exécute les tests. Le stage `production` ne copie que le code et les dépendances de prod,
ce qui réduit la taille de l'image finale et élimine les outils de test de la surface d'attaque.

### Pourquoi un réseau bridge personnalisé ?
Par défaut, Docker place tous les conteneurs sur le même réseau. Un réseau dédié isole les
services : seuls `backend`, `frontend` et `database` peuvent communiquer entre eux.

### Pourquoi un volume persistant pour PostgreSQL ?
Sans volume, `docker compose down` supprime toutes les données. Le volume `postgres-data`
survit aux redémarrages et aux mises à jour de l'image.

### Pourquoi tagger les images Docker avec le SHA de commit ?
Le tag `latest` est écrasé à chaque build → impossible de savoir quelle version est déployée.
Le SHA est immuable et traçable : on peut rollback sur un commit précis en une commande.

### Pourquoi Ingress plutôt que NodePort/LoadBalancer ?
Un Ingress est un point d'entrée unique pour le cluster, avec routage basé sur les URLs
et support natif du TLS. Un LoadBalancer par service coûte plus cher en cloud et ne gère
pas le routage HTTP nativement.

---

## Structure du projet

```
vitalsync/
├── backend/
│   ├── server.js           # API Express
│   ├── package.json
│   ├── Dockerfile          # Multi-stage build
│   ├── .dockerignore
│   └── test/
│       └── health.test.js  # Tests Jest
├── frontend/
│   ├── index.html          # Interface statique
│   ├── nginx.conf          # Config Nginx + proxy /api/
│   └── Dockerfile
├── kubernetes/
│   ├── deployment.yml      # Deployment back-end (2 réplicas)
│   ├── service.yml         # Service ClusterIP
│   ├── ingress.yml         # Ingress HTTP
│   └── secret.yml          # Secret DB
├── .github/
│   └── workflows/
│       └── ci-cd.yml       # Pipeline GitHub Actions
├── docker-compose.yml      # Orchestration locale
├── .env.example            # Template des variables d'env
├── .gitignore
└── README.md
```
