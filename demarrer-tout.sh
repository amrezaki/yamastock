#!/bin/bash

echo "🚀 DÉMARRAGE COMPLET - Application Yama"
echo "========================================"

# Fonction pour nettoyer les ports
cleanup_ports() {
    echo "🧹 Nettoyage des ports..."
    lsof -ti:8082 | xargs kill -9 2>/dev/null || true
    lsof -ti:8081 | xargs kill -9 2>/dev/null || true
    sleep 2
}

# Fonction pour démarrer le backend
start_backend() {
    echo "🔧 Démarrage du Backend..."
    cd /Users/personne/Desktop/App-yama/backend
    export JAVA_HOME=$(pwd)/jdk-17.0.9+9/Contents/Home
    export PATH=$JAVA_HOME/bin:$PATH
    
    # Démarrer le backend en arrière-plan
    nohup ./mvnw spring-boot:run > backend.log 2>&1 &
    BACKEND_PID=$!
    echo "Backend démarré avec PID: $BACKEND_PID"
    
    # Attendre que le backend démarre
    echo "⏳ Attente du démarrage du backend..."
    for i in {1..30}; do
        if curl -s http://localhost:8082/api/public/products > /dev/null 2>&1; then
            echo "✅ Backend démarré avec succès!"
            break
        fi
        echo "   Tentative $i/30..."
        sleep 2
    done
}

# Fonction pour démarrer le frontend
start_frontend() {
    echo "📱 Démarrage du Frontend..."
    cd /Users/personne/Desktop/App-yama/yama
    
    # Démarrer le frontend en arrière-plan
    nohup npx expo start > frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo "Frontend démarré avec PID: $FRONTEND_PID"
    
    # Attendre que le frontend démarre
    echo "⏳ Attente du démarrage du frontend..."
    for i in {1..15}; do
        if curl -s http://localhost:8081 > /dev/null 2>&1; then
            echo "✅ Frontend démarré avec succès!"
            break
        fi
        echo "   Tentative $i/15..."
        sleep 2
    done
}

# Fonction pour tester les services
test_services() {
    echo "🧪 Test des services..."
    
    # Test backend
    if curl -s http://localhost:8082/api/public/products > /dev/null 2>&1; then
        echo "✅ Backend: Fonctionnel"
    else
        echo "❌ Backend: Problème"
    fi
    
    # Test frontend
    if curl -s http://localhost:8081 > /dev/null 2>&1; then
        echo "✅ Frontend: Fonctionnel"
    else
        echo "❌ Frontend: Problème"
    fi
}

# Fonction pour afficher les URLs
show_urls() {
    echo ""
    echo "🌐 URLS D'ACCÈS:"
    echo "================"
    echo "📱 Application: http://localhost:8081"
    echo "⚙️ Administration: http://localhost:8082"
    echo "🔧 API Backend: http://localhost:8082/api/public/products"
    echo ""
    echo "📋 Logs:"
    echo "   Backend: tail -f /Users/personne/Desktop/App-yama/backend/backend.log"
    echo "   Frontend: tail -f /Users/personne/Desktop/App-yama/yama/frontend.log"
    echo ""
}

# Exécution principale
main() {
    cleanup_ports
    start_backend
    start_frontend
    test_services
    show_urls
    
    echo "🎉 DÉMARRAGE TERMINÉ!"
    echo "Vous pouvez maintenant accéder à l'application."
}

# Exécuter le script principal
main

