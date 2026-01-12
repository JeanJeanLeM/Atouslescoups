import './style.css'
import { initializeFirebase, validateFirebaseConfig } from '@core/firebase'
import { ErrorHandler } from '@core/errorHandler'
import { App } from '@components/App'

// Start the application
async function startApp() {
  try {
    console.log('🎮 Initialisation de A Tous Les Coups...')
    
    // Vérifier la configuration Firebase
    if (!validateFirebaseConfig()) {
      throw new Error('Configuration Firebase manquante. Vérifiez votre fichier .env')
    }
    
    // Initialize Firebase
    initializeFirebase()

    // Initialize global error handler
    ErrorHandler.initialize()
    
    // Initialize the main app
    const appContainer = document.getElementById('app')
    if (!appContainer) {
      throw new Error('Container #app non trouvé')
    }
    
    new App(appContainer)
    
    console.log('✅ Application initialisée avec succès')
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error)
    ErrorHandler.handleError(error as Error, 'Erreur d\'initialisation')
    
    // Afficher un message d'erreur à l'utilisateur
    const appContainer = document.getElementById('app')
    if (appContainer) {
      appContainer.innerHTML = `
        <div class="min-h-screen bg-gray-50 flex items-center justify-center">
          <div class="text-center max-w-md mx-auto p-6">
            <div class="text-6xl text-error-500 mb-4">⚠️</div>
            <h2 class="text-xl font-semibold text-gray-900 mb-2">Erreur d'initialisation</h2>
            <p class="text-gray-600 mb-6">
              L'application n'a pas pu démarrer. Vérifiez la configuration Firebase.
            </p>
            <button onclick="window.location.reload()" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
              Réessayer
            </button>
          </div>
        </div>
      `
    }
  }
}

startApp()
