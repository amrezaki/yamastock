# Utiliser Node.js 20 comme image de base
FROM node:20-alpine

# Définir le répertoire de travail
WORKDIR /app

# Installer les dépendances globales
RUN npm install -g expo-cli @expo/cli

# Copier les fichiers de configuration
COPY package*.json ./

# Installer les dépendances
RUN npm ci --only=production

# Copier le code source
COPY . .

# Exposer le port
EXPOSE 8081

# Commande pour démarrer l'application
CMD ["npx", "expo", "start", "--web", "--port", "8081", "--host", "0.0.0.0"]
