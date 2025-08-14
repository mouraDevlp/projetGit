# Installation de Franconville Barber sur votre serveur

## Prérequis
- Python 3.8+ 
- Node.js 16+
- MongoDB (local ou cloud)
- Serveur web (Nginx recommandé)

## Installation Backend (FastAPI)

### 1. Créer l'environnement Python
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate     # Windows
```

### 2. Installer les dépendances
```bash
pip install -r requirements.txt
```

### 3. Configuration
Créer un fichier `.env` dans le dossier `backend/` :
```
MONGO_URL=mongodb://localhost:27017  # ou votre URL MongoDB
GMAIL_EMAIL=votre.email@gmail.com    # pour les confirmations
GMAIL_PASSWORD=votre_mot_de_passe_app
```

### 4. Lancer le backend
```bash
python server.py
# ou
uvicorn server:app --host 0.0.0.0 --port 8001
```

## Installation Frontend (React)

### 1. Installer les dépendances
```bash
cd frontend
npm install
# ou
yarn install
```

### 2. Configuration
Créer un fichier `.env` dans le dossier `frontend/` :
```
REACT_APP_BACKEND_URL=http://votre-domaine.com/api
# ou pour local : http://localhost:8001/api
```

### 3. Build de production
```bash
npm run build
# ou
yarn build
```

## Configuration Nginx

Créer un fichier de configuration Nginx :

```nginx
server {
    listen 80;
    server_name votre-domaine.com;

    # Frontend (React)
    location / {
        root /path/to/frontend/build;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Configuration SSL (HTTPS)

### Avec Certbot (Let's Encrypt) :
```bash
sudo certbot --nginx -d votre-domaine.com
```

## Base de données MongoDB

### Installation locale (Ubuntu) :
```bash
sudo apt update
sudo apt install mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### Ou utiliser MongoDB Atlas (cloud) :
1. Créer un compte sur https://cloud.mongodb.com
2. Créer un cluster gratuit
3. Récupérer l'URL de connexion
4. Mettre à jour MONGO_URL dans .env

## Services de production

### 1. Backend avec systemd
Créer `/etc/systemd/system/franconville-backend.service` :
```ini
[Unit]
Description=Franconville Barber Backend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/backend
Environment=PATH=/path/to/backend/venv/bin
ExecStart=/path/to/backend/venv/bin/python server.py
Restart=always

[Install]
WantedBy=multi-user.target
```

Activer le service :
```bash
sudo systemctl daemon-reload
sudo systemctl enable franconville-backend
sudo systemctl start franconville-backend
```

### 2. Frontend avec Nginx
Copier les fichiers build dans le répertoire web :
```bash
sudo cp -r frontend/build/* /var/www/html/
```

## Configuration Gmail pour les emails

1. Activer l'authentification à 2 facteurs sur Gmail
2. Générer un mot de passe d'application :
   - Compte Google → Sécurité → Mots de passe des applications
   - Sélectionner "Mail" et votre appareil
   - Copier le mot de passe généré dans GMAIL_PASSWORD

## Tests de fonctionnement

### Backend
```bash
curl http://localhost:8001/api/health
curl http://localhost:8001/api/services
```

### Frontend
Ouvrir http://votre-domaine.com dans un navigateur

## Maintenance

### Logs backend
```bash
sudo journalctl -u franconville-backend -f
```

### Redémarrage des services
```bash
sudo systemctl restart franconville-backend
sudo systemctl reload nginx
```

### Sauvegarde MongoDB
```bash
mongodump --db franconville_barber --out /backup/
```

## Sécurité

1. **Firewall** : Ouvrir seulement les ports 80, 443, 22
2. **SSL** : Utiliser HTTPS obligatoirement
3. **MongoDB** : Sécuriser avec authentification
4. **Nginx** : Limiter les requêtes par IP
5. **Backups** : Sauvegarder régulièrement la base de données

## Support

Pour toute question technique, consultez la documentation :
- FastAPI : https://fastapi.tiangolo.com
- React : https://reactjs.org
- MongoDB : https://docs.mongodb.com
- Nginx : https://nginx.org/en/docs/