import { GAME_CONFIG, GAME_THEME } from '../game/gameConfig'
import ATLCLogo from '../assets/images/Atous les coups TXT.png'
import { getFirebaseAuth, getFirebaseRealtimeDB } from '../core/firebase'
import { signInAnonymously, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { ref, set, get } from 'firebase/database'

/**
 * Écran d'onboarding avec vidéo d'initialisation
 * 
 * Première étape du parcours utilisateur
 */
export class OnboardingScreen {
  private container: HTMLElement
  private onComplete: () => void
  private currentState: 'loading' | 'onboarding' = 'loading'
  private loadingProgress: number = 0
  private loadingInterval: number | null = null
  private gameState: any = null

  constructor(container: HTMLElement, onComplete: () => void) {
    this.container = container
    this.onComplete = onComplete
    this.currentState = 'onboarding'
    this.showAuthScreen() // Commencer par l'écran d'authentification
    // this.startLoadingSequence() // Temporairement désactivé pour les tests
  }

  private startLoadingSequence(): void {
    // Démarrer la séquence de chargement de 5 secondes
    const duration = 5000 // 5 secondes
    const updateInterval = 50 // Mise à jour toutes les 50ms
    const steps = duration / updateInterval
    const progressStep = 100 / steps

    this.loadingInterval = window.setInterval(() => {
      this.loadingProgress += progressStep
      
      if (this.loadingProgress >= 100) {
        this.loadingProgress = 100
        this.updateLoadingBar()
        // Nettoyer immédiatement l'interval
        if (this.loadingInterval) {
          clearInterval(this.loadingInterval)
          this.loadingInterval = null
        }
        
        // Attendre 500ms puis passer à l'onboarding
        setTimeout(() => {
          this.currentState = 'onboarding'
    this.render()
        }, 500)
      } else {
        this.updateLoadingBar()
      }
    }, updateInterval)
  }

  private updateLoadingBar(): void {
    const progressBar = document.getElementById('loading-progress')
    const progressText = document.getElementById('loading-text')
    
    if (progressBar) {
      progressBar.style.width = `${this.loadingProgress}%`
    }
    
    if (progressText) {
      progressText.textContent = `${Math.round(this.loadingProgress)}%`
    }
  }

  private render(): void {
    if (this.currentState === 'loading') {
      this.renderLoadingScreen()
    } else {
      this.renderOnboardingScreen()
    }
  }

  private renderLoadingScreen(): void {
    this.container.innerHTML = `
      <div class="loading-screen min-h-screen overflow-hidden relative" style="background-color: #FEF6EC;">
        <!-- Éléments décoratifs flottants -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute top-10 left-10 w-20 h-20 bg-orange-300 rounded-full opacity-20"></div>
          <div class="absolute top-32 right-16 w-16 h-16 bg-pink-300 rounded-full opacity-30"></div>
          <div class="absolute bottom-20 left-20 w-12 h-12 bg-purple-300 rounded-full opacity-25"></div>
          <div class="absolute bottom-40 right-10 w-24 h-24 bg-blue-300 rounded-full opacity-15"></div>
        </div>

        <div class="relative z-10 min-h-screen flex flex-col justify-center items-center px-4 py-8">
          
          <!-- Vidéo d'intro avec effet spectaculaire -->
          <div class="text-center mb-12">
            <div class="relative mb-8">
              <!-- Logo animé avec cercle décoratif -->
              <div class="w-80 h-80 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center relative overflow-hidden shadow-2xl border border-white/30">
                <img 
                  src="${ATLCLogo}" 
                  alt="A Tous Les Coups" 
                  class="h-40 w-auto animate-pulse drop-shadow-lg"
                >
                
                <!-- Effet de particules colorées -->
                <div class="absolute inset-0">
                  <div class="absolute top-4 left-8 w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <div class="absolute top-12 right-6 w-1 h-1 bg-pink-400 rounded-full"></div>
                  <div class="absolute bottom-8 left-6 w-3 h-3 bg-blue-400 rounded-full"></div>
                  <div class="absolute bottom-4 right-8 w-2 h-2 bg-green-400 rounded-full"></div>
                </div>
              </div>
            </div>
            
            <p class="text-xl text-gray-700 font-medium animate-fade-in">
              Chargement en cours...
            </p>
          </div>

          <!-- Barre de progression fake -->
          <div class="w-full max-w-md">
            <div class="text-center mb-4">
              <p class="text-gray-600 text-sm mb-2">Initialisation du jeu...</p>
              <p id="loading-text" class="text-2xl font-bold text-gray-800">0%</p>
            </div>
            
            <div class="w-full bg-gray-300 rounded-full h-3 overflow-hidden shadow-inner">
              <div 
                id="loading-progress" 
                class="h-3 bg-gradient-to-r from-pink-400 via-purple-500 to-blue-500 rounded-full transition-all duration-100 ease-out shadow-lg"
                style="width: 0%"
              ></div>
            </div>
            
            <div class="text-center mt-4">
              <p class="text-gray-500 text-xs">Chargement des dilemmes et prédictions...</p>
                </div>
              </div>
              
                </div>
                </div>
    `
  }

  private renderOnboardingScreen(): void {
    this.container.innerHTML = `
      <div class="onboarding-screen min-h-screen overflow-hidden relative" style="background-color: #FEF6EC;">
        <!-- Éléments décoratifs flottants -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute top-10 left-10 w-20 h-20 bg-yellow-400 rounded-full opacity-20"></div>
          <div class="absolute top-32 right-16 w-16 h-16 bg-green-400 rounded-full opacity-30"></div>
          <div class="absolute bottom-20 left-20 w-12 h-12 bg-orange-400 rounded-full opacity-25"></div>
          <div class="absolute bottom-40 right-10 w-24 h-24 bg-white rounded-full opacity-10"></div>
                </div>

        <div class="relative z-10 min-h-screen flex flex-col justify-center px-4 py-8">
          
          <!-- Logo et titre principal -->
          <div class="text-center mb-8">
            <div class="mb-4 flex justify-center">
              <img 
                src="${ATLCLogo}" 
                alt="A Tous Les Coups" 
                class="h-44 w-auto"
              >
              </div>
            </div>

          <!-- Sous-titre du jeu -->
          <div class="text-center mb-12">
            <p class="text-lg text-gray-700 font-medium">
              Jeu de prédiction et de dilemmes
            </p>
          </div>

          <!-- Règles du jeu - Style épuré -->
          <div class="max-w-md mx-auto mb-8">
            <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 border border-gray-200">
              <div class="flex items-center mb-6">
                <div class="text-2xl mr-3">🎯</div>
                <h2 class="text-xl font-bold text-gray-800">Règles du jeu</h2>
              </div>
              
              <div class="space-y-4 text-gray-700">
                
                <!-- Règle 1: Dilemmes -->
                <div class="flex items-start space-x-3">
                  <div class="text-xl">🤔</div>
                  <div>
                    <div class="font-semibold mb-1">Dilemmes :</div>
                    <div class="text-sm text-gray-600">Répondez à 3 questions en pyramide en 30 secondes</div>
                    </div>
                  </div>

                <!-- Règle 2: Prédictions -->
                <div class="flex items-start space-x-3">
                  <div class="text-xl">🔮</div>
                  <div>
                    <div class="font-semibold mb-1">Prédictions :</div>
                    <div class="text-sm text-gray-600">Devinez les réponses des autres joueurs</div>
              </div>
                </div>

                <!-- Règle 3: Points -->
                <div class="flex items-start space-x-3">
                  <div class="text-xl">⚡</div>
                  <div>
                    <div class="font-semibold mb-1">Points :</div>
                    <div class="text-sm text-gray-600">1 point par bonne prédiction + 1 bonus pour un sans-faute (4 points max)</div>
            </div>
          </div>

                <!-- Règle 4: Victoire -->
                <div class="flex items-start space-x-3">
                  <div class="text-xl">🏆</div>
                  <div>
                    <div class="font-semibold mb-1">Victoire :</div>
                    <div class="text-sm text-gray-600">Le joueur avec le plus de points remporte la partie</div>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <!-- Boutons principaux -->
          <div class="text-center space-y-4">
            <button 
              id="create-game-btn" 
              class="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold text-lg px-8 py-4 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 uppercase tracking-wide"
            >
              🎮 Créer une partie
            </button>
            
            <button 
              id="join-game-btn" 
              class="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold text-lg px-8 py-4 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 uppercase tracking-wide"
            >
              👥 Rejoindre une partie
            </button>
            
            <button 
              id="test-game-btn" 
              class="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-lg px-8 py-4 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 uppercase tracking-wide"
            >
              🎮 Tester l'interface de jeu
            </button>
            
            <div class="mt-6 pt-4 border-t border-gray-300">
              <button 
                id="create-account-btn" 
                class="text-gray-600 hover:text-gray-800 font-medium text-sm underline transition-colors"
              >
                📧 Créer un compte (optionnel)
              </button>
            </div>
          </div>
            
            <div class="mt-4 flex justify-center space-x-4 text-gray-600 text-sm font-medium">
              <span>✨ Gratuit</span>
              <span>🎮 Multijoueur</span>
              <span>⚡ Temps réel</span>
            </div>
          </div>
        </div>
      </div>
    `

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    // Bouton créer une partie
    const createGameBtn = document.getElementById('create-game-btn')
    if (createGameBtn) {
      createGameBtn.addEventListener('click', () => {
        this.handleCreateGame()
      })
    }
    
    // Bouton rejoindre une partie
    const joinGameBtn = document.getElementById('join-game-btn')
    if (joinGameBtn) {
      joinGameBtn.addEventListener('click', () => {
        this.handleJoinGame()
      })
    }
    
    // Bouton créer un compte
    const accountBtn = document.getElementById('account-btn')
    if (accountBtn) {
      accountBtn.addEventListener('click', () => {
        this.showDirectAccountCreation()
      })
    }
    
    // Bouton test interface de jeu
    const testGameBtn = document.getElementById('test-game-btn')
    if (testGameBtn) {
      testGameBtn.addEventListener('click', () => {
        this.showGameScreen()
      })
    }
    
    // Bouton créer un compte
    const createAccountBtn = document.getElementById('create-account-btn')
    if (createAccountBtn) {
      createAccountBtn.addEventListener('click', () => {
        this.handleCreateAccount()
      })
    }

    // Bouton règles détaillées
    const rulesBtn = document.getElementById('rules-btn')
    if (rulesBtn) {
      rulesBtn.addEventListener('click', () => {
        this.showDetailedRules()
      })
    }

  }

  private handleCreateGame(): void {
    // Demander le nom du joueur puis aller au paramétrage
    this.showNamePrompt('Créer une partie')
  }
  
  private handleJoinGame(): void {
    // Demander le nom du joueur puis code de partie
    this.showNamePrompt('Rejoindre une partie')
  }
  
  private handleCreateAccount(): void {
    // Afficher le formulaire de création de compte
    this.showAccountForm()
  }
  
  private showNamePrompt(action: string): void {
    const modal = document.createElement('div')
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
        <div class="text-center mb-6">
          <div class="text-4xl mb-3">👋</div>
          <h3 class="text-xl font-bold text-gray-900 mb-2">${action}</h3>
          <p class="text-gray-600">Comment veux-tu t'appeler ?</p>
        </div>
        
        <div class="space-y-4">
          <input 
            type="text" 
            id="player-name-input" 
            class="w-full text-center text-lg font-bold py-3 rounded-xl border-2 border-gray-200 focus:border-red-400 focus:outline-none transition-colors" 
            placeholder="Ton nom"
            maxlength="20"
            autocomplete="off"
          >
          
          <div class="flex space-x-3">
            <button 
              id="cancel-btn" 
              class="flex-1 bg-gray-200 text-gray-800 font-bold py-3 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Annuler
            </button>
            <button 
              id="continue-btn" 
              class="flex-1 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold py-3 rounded-xl hover:shadow-lg transition-all"
            >
              Continuer
            </button>
          </div>
        </div>
      </div>
    `
    
    document.body.appendChild(modal)
    
    // Focus sur l'input
    const input = modal.querySelector('#player-name-input') as HTMLInputElement
    input?.focus()
    
    // Event listeners
    modal.querySelector('#cancel-btn')?.addEventListener('click', () => {
      document.body.removeChild(modal)
    })
    
    modal.querySelector('#continue-btn')?.addEventListener('click', () => {
      const playerName = input.value.trim()
      if (playerName) {
        document.body.removeChild(modal)
        if (action === 'Créer une partie') {
          this.proceedToGameSetup(playerName)
        } else {
          this.proceedToJoinGame(playerName)
        }
      } else {
        input.classList.add('border-red-500')
        input.placeholder = 'Le nom est requis!'
      }
    })
    
    // Enter key support
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        modal.querySelector('#continue-btn')?.click()
      }
    })
  }
  
  private proceedToGameSetup(playerName: string): void {
    console.log('🎮 Créer une partie pour:', playerName)
    this.showGameSetupScreen(playerName)
  }
  
  private proceedToJoinGame(playerName: string): void {
    console.log('🎮 Rejoindre une partie pour:', playerName)
    // TODO: Implémenter la navigation vers l'écran de saisie du code
    alert(`Bienvenue ${playerName}! Écran de saisie du code de partie en cours de développement...`)
  }
  
  private showAccountForm(): void {
    console.log('📧 Créer un compte - Redirection vers formulaire')
    this.createSimpleAccountForm()
  }
  
  private showGameSetupScreen(playerName: string): void {
    this.container.innerHTML = `
      <div class="game-setup-screen min-h-screen overflow-hidden relative" style="background-color: #FEF6EC;">
        <!-- Header avec logo -->
        <div class="text-center py-6 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
          <div class="flex justify-center items-center space-x-3">
            <img 
              src="${ATLCLogo}" 
              alt="A Tous Les Coups" 
              class="h-12 w-auto"
            >
            <div>
              <h1 class="text-xl font-bold text-gray-800">Paramètres de partie</h1>
              <p class="text-sm text-gray-600">Salut ${playerName} ! Configure ta partie</p>
            </div>
          </div>
        </div>

        <div class="max-w-2xl mx-auto px-4 py-8 space-y-8">
          
          <!-- Nombre de joueurs -->
          <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
            <div class="flex items-center mb-4">
              <div class="text-2xl mr-3">👥</div>
              <div>
                <h3 class="text-lg font-bold text-gray-800">Nombre de joueurs</h3>
                <p class="text-sm text-gray-600">De 3 à 8 joueurs peuvent participer</p>
              </div>
            </div>
            
            <div class="grid grid-cols-6 gap-3">
              ${Array.from({length: 6}, (_, i) => i + 3).map(num => `
                <button 
                  class="player-count-btn aspect-square rounded-xl font-bold text-lg border-2 transition-all duration-200 hover:scale-105 ${num === 4 ? 'bg-gradient-to-br from-pink-500 to-orange-500 text-white border-transparent shadow-lg' : 'bg-white text-gray-700 border-gray-300 hover:border-pink-400'}" 
                  data-count="${num}"
                >
                  ${num}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Paramètres de temps -->
          <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
            <div class="flex items-center mb-6">
              <div class="text-2xl mr-3">⏱️</div>
              <div>
                <h3 class="text-lg font-bold text-gray-800">Temps de jeu</h3>
                <p class="text-sm text-gray-600">Ajuste les durées selon tes préférences</p>
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Temps dilemmes -->
              <div class="space-y-3">
                <label class="flex items-center text-gray-700 font-medium">
                  <span class="text-lg mr-2">🤔</span>
                  Temps pour les dilemmes
                </label>
                <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <input 
                    type="range" 
                    id="dilemma-time" 
                    min="15" 
                    max="60" 
                    value="30" 
                    class="flex-1 slider-thumb"
                  >
                  <span id="dilemma-time-display" class="bg-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold min-w-[4rem] text-center shadow-md">
                    30s
                  </span>
                </div>
              </div>
              
              <!-- Temps prédictions -->
              <div class="space-y-3">
                <label class="flex items-center text-gray-700 font-medium">
                  <span class="text-lg mr-2">🔮</span>
                  Temps pour les prédictions
                </label>
                <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <input 
                    type="range" 
                    id="prediction-time" 
                    min="30" 
                    max="120" 
                    value="60" 
                    class="flex-1 slider-thumb"
                  >
                  <span id="prediction-time-display" class="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold min-w-[4rem] text-center shadow-md">
                    60s
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Options avancées -->
          <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
            <div class="flex items-center mb-4">
              <div class="text-2xl mr-3">⚙️</div>
              <div>
                <h3 class="text-lg font-bold text-gray-800">Options avancées</h3>
                <p class="text-sm text-gray-600">Personnalise ton expérience de jeu</p>
              </div>
            </div>
            
            <div class="space-y-4">
              <label class="flex items-center justify-between cursor-pointer">
                <div class="flex items-center">
                  <span class="text-lg mr-3">📊</span>
                  <div>
                    <div class="font-medium text-gray-800">Afficher les résultats détaillés</div>
                    <div class="text-sm text-gray-600">Voir qui a prédit quoi après chaque tour</div>
                  </div>
                </div>
                <div class="relative">
                  <input type="checkbox" id="show-results" checked class="sr-only">
                  <div class="toggle-bg bg-gradient-to-r from-pink-500 to-orange-500 w-11 h-6 rounded-full shadow-inner"></div>
                  <div class="toggle-dot absolute left-0.5 top-0.5 bg-white w-5 h-5 rounded-full transition transform translate-x-5"></div>
                </div>
              </label>
              
              <label class="flex items-center justify-between cursor-pointer">
                <div class="flex items-center">
                  <span class="text-lg mr-3">🎵</span>
                  <div>
                    <div class="font-medium text-gray-800">Sons et effets</div>
                    <div class="text-sm text-gray-600">Musique et bruitages pendant le jeu</div>
                  </div>
                </div>
                <div class="relative">
                  <input type="checkbox" id="enable-sounds" checked class="sr-only">
                  <div class="toggle-bg bg-gradient-to-r from-pink-500 to-orange-500 w-11 h-6 rounded-full shadow-inner"></div>
                  <div class="toggle-dot absolute left-0.5 top-0.5 bg-white w-5 h-5 rounded-full transition transform translate-x-5"></div>
                </div>
              </label>
            </div>
          </div>

          <!-- Résumé de la configuration -->
          <div class="bg-gradient-to-br from-pink-50 to-orange-50 rounded-3xl p-6 border border-pink-200">
            <div class="flex items-center mb-4">
              <div class="text-2xl mr-3">📋</div>
              <h3 class="text-lg font-bold text-gray-800">Résumé de ta partie</h3>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div class="bg-white/60 rounded-2xl p-4">
                <div class="text-2xl mb-2">👥</div>
                <div id="summary-players" class="text-lg font-bold text-gray-800">4</div>
                <div class="text-xs text-gray-600">joueurs max</div>
              </div>
              <div class="bg-white/60 rounded-2xl p-4">
                <div class="text-2xl mb-2">🔮</div>
                <div id="summary-prediction-time" class="text-lg font-bold text-gray-800">60s</div>
                <div class="text-xs text-gray-600">prédictions</div>
              </div>
              <div class="bg-white/60 rounded-2xl p-4">
                <div class="text-2xl mb-2">🤔</div>
                <div id="summary-dilemma-time" class="text-lg font-bold text-gray-800">30s</div>
                <div class="text-xs text-gray-600">par dilemme</div>
              </div>
              <div class="bg-white/60 rounded-2xl p-4">
                <div class="text-2xl mb-2">⏱️</div>
                <div id="summary-total-time" class="text-lg font-bold text-gray-800">20min</div>
                <div class="text-xs text-gray-600">estimé</div>
              </div>
            </div>
          </div>

          <!-- Boutons d'action -->
          <div class="flex space-x-4">
            <button 
              id="back-to-menu-btn"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 rounded-2xl transition-all duration-300"
            >
              ← Retour
            </button>
            <button 
              id="create-lobby-btn"
              class="flex-2 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              🚀 Créer le salon
            </button>
          </div>
        </div>
      </div>
    `
    
    this.setupGameSetupListeners(playerName)
  }
  
  private setupGameSetupListeners(playerName: string): void {
    let selectedPlayerCount = 4
    let dilemmaTime = 30
    let predictionTime = 60
    
    // Gestion des boutons de nombre de joueurs
    const playerCountBtns = document.querySelectorAll('.player-count-btn')
    playerCountBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLElement
        const count = parseInt(target.dataset.count || '4')
        
        // Reset tous les boutons
        playerCountBtns.forEach(b => {
          b.className = 'player-count-btn aspect-square rounded-xl font-bold text-lg border-2 transition-all duration-200 hover:scale-105 bg-white text-gray-700 border-gray-300 hover:border-pink-400'
        })
        
        // Activer le bouton sélectionné
        target.className = 'player-count-btn aspect-square rounded-xl font-bold text-lg border-2 transition-all duration-200 hover:scale-105 bg-gradient-to-br from-pink-500 to-orange-500 text-white border-transparent shadow-lg'
        
        selectedPlayerCount = count
        this.updateSummary(selectedPlayerCount, dilemmaTime, predictionTime)
      })
    })
    
    // Gestion du slider temps dilemmes
    const dilemmaTimeSlider = document.getElementById('dilemma-time') as HTMLInputElement
    const dilemmaTimeDisplay = document.getElementById('dilemma-time-display')
    
    if (dilemmaTimeSlider && dilemmaTimeDisplay) {
      dilemmaTimeSlider.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement
        dilemmaTime = parseInt(target.value)
        dilemmaTimeDisplay.textContent = `${dilemmaTime}s`
        this.updateSummary(selectedPlayerCount, dilemmaTime, predictionTime)
      })
    }
    
    // Gestion du slider temps prédictions
    const predictionTimeSlider = document.getElementById('prediction-time') as HTMLInputElement
    const predictionTimeDisplay = document.getElementById('prediction-time-display')
    
    if (predictionTimeSlider && predictionTimeDisplay) {
      predictionTimeSlider.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement
        predictionTime = parseInt(target.value)
        predictionTimeDisplay.textContent = `${predictionTime}s`
        this.updateSummary(selectedPlayerCount, dilemmaTime, predictionTime)
      })
    }
    
    // Gestion des toggles
    this.setupToggleListeners()
    
    // Bouton retour
    const backBtn = document.getElementById('back-to-menu-btn')
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.render() // Retour à l'écran d'onboarding
      })
    }
    
    // Bouton créer salon
    const createLobbyBtn = document.getElementById('create-lobby-btn')
    if (createLobbyBtn) {
      createLobbyBtn.addEventListener('click', () => {
        this.createGameLobby(playerName, {
          maxPlayers: selectedPlayerCount,
          dilemmaTime,
          predictionTime,
          showResults: (document.getElementById('show-results') as HTMLInputElement)?.checked || true,
          enableSounds: (document.getElementById('enable-sounds') as HTMLInputElement)?.checked || true
        })
      })
    }
  }
  
  private setupToggleListeners(): void {
    const toggles = document.querySelectorAll('input[type="checkbox"]')
    toggles.forEach(toggle => {
      const toggleElement = toggle as HTMLInputElement
      const toggleBg = toggleElement.parentElement?.querySelector('.toggle-bg')
      const toggleDot = toggleElement.parentElement?.querySelector('.toggle-dot')
      
      // État initial
      this.updateToggleVisual(toggleElement, toggleBg as HTMLElement, toggleDot as HTMLElement)
      
      toggleElement.addEventListener('change', () => {
        this.updateToggleVisual(toggleElement, toggleBg as HTMLElement, toggleDot as HTMLElement)
      })
    })
  }
  
  private updateToggleVisual(input: HTMLInputElement, bg: HTMLElement, dot: HTMLElement): void {
    if (input.checked) {
      bg.className = 'toggle-bg bg-gradient-to-r from-pink-500 to-orange-500 w-11 h-6 rounded-full shadow-inner'
      dot.className = 'toggle-dot absolute left-0.5 top-0.5 bg-white w-5 h-5 rounded-full transition transform translate-x-5'
    } else {
      bg.className = 'toggle-bg bg-gray-400 w-11 h-6 rounded-full shadow-inner'
      dot.className = 'toggle-dot absolute left-0.5 top-0.5 bg-white w-5 h-5 rounded-full transition transform'
    }
  }
  
  private updateSummary(players: number, dilemmaTime: number, predictionTime: number): void {
    const summaryPlayers = document.getElementById('summary-players')
    const summaryDilemmaTime = document.getElementById('summary-dilemma-time')
    const summaryPredictionTime = document.getElementById('summary-prediction-time')
    const summaryTotalTime = document.getElementById('summary-total-time')
    
    if (summaryPlayers) summaryPlayers.textContent = players.toString()
    if (summaryDilemmaTime) summaryDilemmaTime.textContent = `${dilemmaTime}s`
    if (summaryPredictionTime) summaryPredictionTime.textContent = `${predictionTime}s`
    
    // Calcul approximatif du temps total : Temps par prédiction * nombre de joueurs * 3
    const totalSeconds = predictionTime * players * 3
    const totalMinutes = Math.ceil(totalSeconds / 60)
    
    if (summaryTotalTime) summaryTotalTime.textContent = `${totalMinutes}min`
  }
  
  private createGameLobby(playerName: string, config: any): void {
    console.log('🚀 Création du salon avec config:', config)
    console.log('👤 Hôte:', playerName)
    
    // Animation du bouton
    const btn = document.getElementById('create-lobby-btn')
    if (btn) {
      btn.innerHTML = '🔄 Création du salon...'
      btn.classList.add('animate-pulse')
      
      // Simulation de création
    setTimeout(() => {
        this.showGameLobby(playerName, config)
      }, 2000)
    }
  }
  
  private generateGameCode(): string {
    return Math.random().toString(36).substr(2, 6).toUpperCase()
  }
  
  private generateGameLink(gameCode: string): string {
    return `${window.location.origin}/?join=${gameCode}`
  }
  
  private showGameLobby(hostName: string, config: any): void {
    const gameCode = this.generateGameCode()
    const gameLink = this.generateGameLink(gameCode)
    
    this.container.innerHTML = `
      <div class="game-lobby-screen min-h-screen overflow-hidden relative" style="background-color: #FEF6EC;">
        <!-- Header avec logo et statut -->
        <div class="text-center py-6 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
          <div class="flex justify-center items-center space-x-3 mb-2">
            <img 
              src="${ATLCLogo}" 
              alt="A Tous Les Coups" 
              class="h-10 w-auto"
            >
            <div>
              <h1 class="text-lg font-bold text-gray-800">Salon de ${hostName}</h1>
              <div class="flex items-center justify-center space-x-2 text-sm">
                <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span class="text-gray-600">En attente de joueurs</span>
              </div>
            </div>
          </div>
        </div>

        <div class="max-w-4xl mx-auto px-4 py-6 space-y-6">
          
          <!-- Code de partie et partage -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <!-- Code de partie -->
            <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
              <div class="text-center">
                <div class="flex items-center justify-center mb-4">
                  <div class="text-3xl mr-3">🎯</div>
                  <h2 class="text-xl font-bold text-gray-800">Code de partie</h2>
                </div>
                
                <div class="bg-gradient-to-br from-pink-500 to-orange-500 text-white rounded-2xl p-6 mb-4">
                  <div class="text-4xl font-black tracking-wider mb-2" id="game-code">${gameCode}</div>
                  <p class="text-pink-100 text-sm">Communique ce code à tes amis</p>
                </div>
                
                <div class="space-y-3">
                  <button 
                    id="copy-code-btn"
                    class="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <span>🔗</span>
                    <span>Copier le lien du salon</span>
                  </button>
                  
                  <button 
                    id="share-link-btn"
                    class="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <span>🔗</span>
                    <span>Partager le lien</span>
                  </button>
                </div>
              </div>
            </div>
            
            <!-- QR Code -->
            <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
              <div class="text-center">
                <div class="flex items-center justify-center mb-4">
                  <div class="text-3xl mr-3">📱</div>
                  <h2 class="text-xl font-bold text-gray-800">QR Code</h2>
                </div>
                
                <div class="bg-white rounded-2xl p-6 mb-4 inline-block border-2 border-gray-200">
                  <div id="qr-code-container" class="w-48 h-48 flex items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                    <div class="text-center text-gray-500">
                      <div class="text-4xl mb-2">📱</div>
                      <div class="text-sm">QR Code</div>
                      <div class="text-xs">${gameCode}</div>
                    </div>
                  </div>
                </div>
                
                <p class="text-gray-600 text-sm">Scanne avec ton téléphone pour rejoindre</p>
              </div>
            </div>
          </div>
          
          <!-- Liste des joueurs -->
          <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center">
                <div class="text-2xl mr-3">👥</div>
                <div>
                  <h2 class="text-xl font-bold text-gray-800">Joueurs dans le salon</h2>
                  <p class="text-sm text-gray-600">
                    <span id="current-players-count">1</span>/<span id="max-players-count">${config.maxPlayers}</span> joueurs
                  </p>
                </div>
              </div>
              <button id="refresh-players-btn" class="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-xl transition-all duration-300">
                <span class="text-lg">🔄</span>
              </button>
            </div>
            
            <div id="players-list" class="space-y-3">
              <!-- Hôte -->
              <div class="flex items-center justify-between bg-gradient-to-r from-pink-50 to-orange-50 p-4 rounded-2xl border border-pink-200">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-gradient-to-br from-pink-500 to-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                    ${hostName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div class="font-bold text-gray-800">${hostName}</div>
                    <div class="text-sm text-pink-600 flex items-center">
                      <span class="w-2 h-2 bg-pink-500 rounded-full mr-1"></span>
                      Hôte • En ligne
                    </div>
                  </div>
                </div>
                <div class="bg-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                  👑 HÔTE
                </div>
              </div>
              
              <!-- Slots vides -->
              ${Array.from({length: config.maxPlayers - 1}, (_, i) => `
                <div class="flex items-center justify-between bg-gray-50 p-4 rounded-2xl border-2 border-dashed border-gray-300">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <span class="text-gray-400 text-lg">👤</span>
                    </div>
                    <div>
                      <div class="font-medium text-gray-400">En attente...</div>
                      <div class="text-sm text-gray-400">Slot ${i + 2}</div>
                    </div>
                  </div>
                  <div class="text-gray-400 text-xs">
                    Vide
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          
          <!-- Configuration résumée -->
          <div class="bg-gradient-to-br from-purple-50 to-blue-50 rounded-3xl p-6 border border-purple-200">
            <div class="flex items-center mb-4">
              <div class="text-2xl mr-3">⚙️</div>
              <h2 class="text-xl font-bold text-gray-800">Configuration de la partie</h2>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div class="text-center bg-white/60 rounded-2xl p-3">
                <div class="text-2xl mb-1">🤔</div>
                <div class="font-bold text-gray-800">${config.dilemmaTime}s</div>
                <div class="text-xs text-gray-600">Dilemmes</div>
              </div>
              <div class="text-center bg-white/60 rounded-2xl p-3">
                <div class="text-2xl mb-1">🔮</div>
                <div class="font-bold text-gray-800">${config.predictionTime}s</div>
                <div class="text-xs text-gray-600">Prédictions</div>
              </div>
              <div class="text-center bg-white/60 rounded-2xl p-3">
                <div class="text-2xl mb-1">📊</div>
                <div class="font-bold text-gray-800">${config.showResults ? 'Oui' : 'Non'}</div>
                <div class="text-xs text-gray-600">Résultats</div>
              </div>
              <div class="text-center bg-white/60 rounded-2xl p-3">
                <div class="text-2xl mb-1">🎵</div>
                <div class="font-bold text-gray-800">${config.enableSounds ? 'Oui' : 'Non'}</div>
                <div class="text-xs text-gray-600">Sons</div>
              </div>
            </div>
          </div>
          
          <!-- Boutons d'action -->
          <div class="flex flex-col sm:flex-row gap-4">
            <button 
              id="leave-lobby-btn"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 rounded-2xl transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <span>←</span>
              <span>Quitter le salon</span>
            </button>
            
            <button 
              id="start-game-btn"
              class="flex-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <span>🚀</span>
              <span>Lancer la partie</span>
            </button>
          </div>
        </div>
        
        <!-- Toast notifications -->
        <div id="toast-container" class="fixed top-4 right-4 space-y-2 z-50"></div>
      </div>
    `
    
    this.setupLobbyListeners(gameCode, gameLink, hostName, config)
  }
  
  private showAccountCreationForm(): void {
    console.log('📧 Nouveau formulaire de création de compte')
    
    this.container.innerHTML = `
      <div class="account-creation-screen min-h-screen" style="background-color: #FEF6EC;">
        <!-- Header -->
        <div class="text-center py-4 border-b border-gray-200 bg-white/50">
          <img src="${ATLCLogo}" alt="A Tous Les Coups" class="h-8 w-auto mx-auto mb-2">
          <h1 class="text-lg font-bold text-gray-800">🎮 Créer ton profil</h1>
          <p class="text-sm text-gray-600">Personnalise ton expérience de jeu</p>
        </div>

        <div class="max-w-lg mx-auto px-4 py-6">
          
          <!-- Formulaire simple -->
          <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 mb-6">
            
            <!-- Avatar -->
            <div class="text-center mb-6">
              <label class="block text-sm font-bold text-gray-800 mb-3">Choisis ton avatar</label>
              <div id="selected-avatar" class="text-4xl mb-3 p-3 bg-pink-50 rounded-xl inline-block">🎮</div>
              <div class="grid grid-cols-8 gap-2">
                ${['😀', '😎', '🤩', '🥳', '😊', '🤗', '🦄', '🚀', '⭐', '🎯', '🎮', '🔥', '🌟', '😇', '🤓', '😋'].map(emoji => `
                  <button class="avatar-choice text-2xl p-2 bg-gray-100 hover:bg-pink-100 rounded-lg border-2 border-transparent hover:border-pink-300 transition-colors" data-emoji="${emoji}">
                    ${emoji}
                  </button>
                `).join('')}
              </div>
            </div>
            
            <!-- Nom -->
            <div class="mb-6">
              <label class="block text-sm font-bold text-gray-800 mb-2">Ton nom de joueur</label>
              <input 
                type="text" 
                id="player-name"
                placeholder="Saisis ton nom (2-20 caractères)"
                maxlength="20"
                class="w-full p-3 text-base border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none transition-colors"
              >
              <div id="name-status" class="mt-2 text-sm text-gray-600"></div>
            </div>
            
            <!-- Avantages -->
            <div class="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-6">
              <div class="text-sm font-bold text-gray-800 mb-3">🎁 Avec un compte tu peux :</div>
              <div class="space-y-2 text-sm text-gray-700">
                <div class="flex items-center"><span class="text-green-500 mr-2">✓</span>Sauvegarder tes statistiques</div>
                <div class="flex items-center"><span class="text-green-500 mr-2">✓</span>Ajouter des amis</div>
                <div class="flex items-center"><span class="text-green-500 mr-2">✓</span>Rejoindre leurs parties facilement</div>
              </div>
            </div>
            
            <div class="flex space-x-3">
              <button 
                id="back-simple"
                class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-xl transition-colors"
              >
                ← Retour
              </button>
              <button 
                id="create-simple"
                class="flex-2 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 disabled:opacity-50"
                disabled
              >
                🚀 Créer mon profil
              </button>
            </div>
            
          </div>
        </div>
        
        <!-- Loading -->
        <div id="account-loading" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
          <div class="bg-white rounded-xl p-6 text-center max-w-sm mx-4">
            <div class="text-3xl mb-3 animate-spin">⏳</div>
            <div class="font-bold text-gray-800 mb-2">Création en cours...</div>
            <div class="text-sm text-gray-600">Veuillez patienter</div>
          </div>
        </div>
      </div>
    `
    
    this.setupSimpleAccountForm()
  }
  
  private showGameScreen(): void {
    // Données de démonstration
    const currentPlayer = 'Alex'
    const isActivePlayer = true
    const timeRemaining = 25
    const maxTime = 30
    
    // État du jeu
    if (!this.gameState) {
      this.gameState = {
        level: 1,
        answers: {},
        theme: 'Situations délicates'
      }
    }
    
    const dilemma = this.getCurrentDilemma()
    
    this.container.innerHTML = `
      <div class="game-screen min-h-screen" style="background-color: #FEF6EC;">
        <!-- En-tête compact -->
        <div class="bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-3">
          <div class="max-w-4xl mx-auto flex items-center justify-between">
            
            <!-- Joueur + Timer en une ligne -->
            <div class="flex items-center space-x-4">
              <div class="bg-gradient-to-r from-pink-500 to-orange-500 text-white px-4 py-2 rounded-xl">
                <div class="flex items-center space-x-2">
                  <span class="text-lg">👤</span>
                  <span class="font-bold">${currentPlayer}</span>
                  <span class="text-xs opacity-90">${isActivePlayer ? '🎯' : '🔮'}</span>
                </div>
              </div>
              
              <div class="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-bold">
                📚 ${dilemma.theme} • ${dilemma.level}/3
              </div>
            </div>
            
            <!-- Timer compact -->
            <div class="bg-white rounded-xl p-3 border border-gray-200">
              <div class="flex items-center space-x-2">
                <div class="text-xl font-bold ${timeRemaining <= 10 ? 'text-red-500' : timeRemaining <= 20 ? 'text-orange-500' : 'text-green-500'}">
                  ${timeRemaining}s
                </div>
                <div class="w-20">
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-gradient-to-r ${timeRemaining <= 10 ? 'from-red-500 to-red-600' : timeRemaining <= 20 ? 'from-orange-500 to-orange-600' : 'from-green-500 to-green-600'} h-2 rounded-full transition-all duration-1000" 
                         style="width: ${(timeRemaining / maxTime) * 100}%"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Contenu principal compact -->
        <div class="max-w-4xl mx-auto px-4 py-4">
          ${isActivePlayer ? this.renderActivePlayerInterface(dilemma) : this.renderPredictionInterface(dilemma, currentPlayer)}
        </div>
      </div>
    `
    
    this.setupGameListeners()
  }
  
  private getCurrentDilemma(): any {
    const baseData = {
      theme: this.gameState.theme,
      level: this.gameState.level
    }
    
    if (this.gameState.level === 1) {
      return {
        ...baseData,
        question: 'Tu es en retard à un rendez-vous important...',
        optionA: { emoji: '🚗', text: 'Voiture' },
        optionB: { emoji: '🚇', text: 'Transport' }
      }
    } else if (this.gameState.level === 2) {
      const previousChoice = this.gameState.answers[1]
      if (previousChoice === 'A') {
        return {
          ...baseData,
          question: 'Tu prends ta voiture mais il y a des bouchons...',
          optionA: { emoji: '📱', text: 'Appeler' },
          optionB: { emoji: '⚡', text: 'Foncer' }
        }
      } else {
        return {
          ...baseData,
          question: 'Le métro arrive, mais il est bondé...',
          optionA: { emoji: '🏃', text: 'Courir' },
          optionB: { emoji: '⏰', text: 'Attendre' }
        }
      }
    } else {
      // Niveau 3
      const choice1 = this.gameState.answers[1]
      const choice2 = this.gameState.answers[2]
      
      return {
        ...baseData,
        question: `Tu arrives finalement... Comment réagis-tu ?`,
        optionA: { emoji: '😅', text: 'Excuse' },
        optionB: { emoji: '😎', text: 'Calme' }
      }
    }
  }
  
  private renderActivePlayerInterface(dilemma: any): string {
    return `
      <!-- Carte dilemme compacte -->
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-200 mb-4">
        <div class="text-center mb-4">
          <h2 class="text-lg font-bold text-gray-900 mb-2">🤔 Dilemme</h2>
          <p class="text-base text-gray-700 leading-relaxed">
            ${dilemma.question}
          </p>
        </div>
        
        <!-- Choix A et B compacts -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          
          <!-- Option A -->
          <button 
            id="choice-a" 
            class="choice-btn bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold p-4 rounded-xl transition-all duration-300 transform hover:scale-105 group"
          >
            <div class="text-center">
              <div class="text-3xl mb-2">${dilemma.optionA.emoji}</div>
              <div class="text-sm mb-1">Option A</div>
              <div class="text-sm opacity-90">${dilemma.optionA.text}</div>
            </div>
          </button>
          
          <!-- Option B -->
          <button 
            id="choice-b" 
            class="choice-btn bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-bold p-4 rounded-xl transition-all duration-300 transform hover:scale-105 group"
          >
            <div class="text-center">
              <div class="text-3xl mb-2">${dilemma.optionB.emoji}</div>
              <div class="text-sm mb-1">Option B</div>
              <div class="text-sm opacity-90">${dilemma.optionB.text}</div>
            </div>
          </button>
          
        </div>
      </div>
      
      <!-- Progression pyramide compacte -->
      <div class="bg-white/90 backdrop-blur-sm rounded-xl p-3 border border-gray-200 text-center">
        <div class="text-xs font-medium text-gray-700 mb-2">Progression</div>
        <div class="flex justify-center space-x-2">
          ${[1, 2, 3].map(level => `
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              level < dilemma.level ? 'bg-green-500 text-white' :
              level === dilemma.level ? 'bg-blue-500 text-white animate-pulse' :
              'bg-gray-200 text-gray-400'
            }">
              ${level < dilemma.level ? '✓' : level}
            </div>
          `).join('')}
        </div>
      </div>
    `
  }
  
  private renderPredictionInterface(dilemma: any, playerName: string): string {
    return `
      <!-- Thème -->
      <div class="text-center mb-6">
        <div class="inline-block bg-orange-100 text-orange-800 px-4 py-2 rounded-full font-bold text-sm">
          🔮 Mode Prédiction • ${dilemma.theme}
        </div>
      </div>
      
      <!-- Interface de prédiction -->
      <div class="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200 mb-8">
        <div class="text-center mb-8">
          <div class="text-2xl mb-4">🔮</div>
          <h2 class="text-2xl font-bold text-gray-900 mb-2">Que va choisir ${playerName} ?</h2>
          <p class="text-lg text-gray-700 leading-relaxed max-w-2xl mx-auto">
            ${dilemma.question}
          </p>
        </div>
        
        <!-- Prédictions pour les 3 niveaux -->
        <div class="space-y-6">
          
          ${[1, 2, 3].map(level => `
            <div class="prediction-level border border-gray-200 rounded-2xl p-6" data-level="${level}">
              <div class="flex items-center justify-between mb-4">
                <span class="font-bold text-gray-900">Niveau ${level}</span>
                <div class="w-6 h-6 rounded-full ${level === 1 ? 'bg-blue-500' : 'bg-gray-300'}"></div>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <button class="prediction-btn bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium py-4 px-6 rounded-xl transition-colors border-2 border-transparent hover:border-blue-300" 
                        data-level="${level}" data-prediction="A">
                  <div class="text-2xl mb-2">${dilemma.optionA.emoji}</div>
                  <div>Option A</div>
                </button>
                <button class="prediction-btn bg-purple-100 hover:bg-purple-200 text-purple-800 font-medium py-4 px-6 rounded-xl transition-colors border-2 border-transparent hover:border-purple-300" 
                        data-level="${level}" data-prediction="B">
                  <div class="text-2xl mb-2">${dilemma.optionB.emoji}</div>
                  <div>Option B</div>
                </button>
              </div>
            </div>
          `).join('')}
          
        </div>
        
        <div class="mt-8 text-center">
          <button id="submit-predictions-btn" class="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
            ✅ Valider mes prédictions
          </button>
          <div id="predictions-status" class="mt-3 text-sm text-gray-600">
            Sélectionnez vos prédictions pour les 3 niveaux
          </div>
        </div>
      </div>
    `
  }
  
  private setupGameListeners(): void {
    // Boutons de choix pour le joueur actif
    const choiceButtons = document.querySelectorAll('.choice-btn')
    choiceButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement
        const choice = target.id === 'choice-a' ? 'A' : 'B'
        this.handlePlayerChoice(choice)
      })
    })
    
    // Boutons de prédiction
    const predictionBtns = document.querySelectorAll('.prediction-btn')
    let selectedPredictions: Record<string, string> = {}
    
    predictionBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement
        const level = target.getAttribute('data-level')
        const prediction = target.getAttribute('data-prediction')
        
        if (level && prediction) {
          // Désélectionner les autres boutons du même niveau
          const levelBtns = document.querySelectorAll(`[data-level="${level}"]`)
          levelBtns.forEach(b => {
            b.classList.remove('bg-blue-500', 'bg-purple-500', 'text-white', 'border-blue-500', 'border-purple-500')
            b.classList.add(prediction === 'A' ? 'bg-blue-100' : 'bg-purple-100')
            b.classList.add(prediction === 'A' ? 'text-blue-800' : 'text-purple-800')
          })
          
          // Sélectionner le bouton cliqué
          target.classList.remove('bg-blue-100', 'bg-purple-100', 'text-blue-800', 'text-purple-800')
          target.classList.add(prediction === 'A' ? 'bg-blue-500' : 'bg-purple-500', 'text-white', 'border-transparent')
          
          selectedPredictions[level] = prediction
          
          // Vérifier si toutes les prédictions sont faites
          const submitBtn = document.getElementById('submit-predictions-btn')
          const statusDiv = document.getElementById('predictions-status')
          
          if (Object.keys(selectedPredictions).length === 3) {
            submitBtn?.removeAttribute('disabled')
            if (statusDiv) statusDiv.textContent = '✓ Toutes les prédictions sélectionnées'
          } else {
            submitBtn?.setAttribute('disabled', 'true')
            if (statusDiv) statusDiv.textContent = `Prédictions: ${Object.keys(selectedPredictions).length}/3`
          }
        }
      })
    })
    
    // Bouton de validation des prédictions
    const submitBtn = document.getElementById('submit-predictions-btn')
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        this.handlePredictionsSubmit(selectedPredictions)
      })
    }
  }
  
  private handlePlayerChoice(choice: 'A' | 'B'): void {
    console.log(`Niveau ${this.gameState.level}: Joueur a choisi ${choice}`)
    
    // Enregistrer la réponse
    this.gameState.answers[this.gameState.level] = choice
    
    // Passer au niveau suivant
    if (this.gameState.level < 3) {
      this.gameState.level += 1
      
      // Recharger l'interface avec le nouveau niveau
      setTimeout(() => {
        this.showGameScreen()
      }, 800)
    } else {
      // Fin de la pyramide
        setTimeout(() => {
        this.showGameResults()
      }, 800)
    }
  }
  
  // Méthodes supprimées - doublons, gardées en version plus récente en fin de fichier
  
  private handlePredictionsSubmit(predictions: Record<string, string>): void {
    console.log('Prédictions soumises:', predictions)
    
    setTimeout(() => {
      alert('Prédictions enregistrées ! En attente des autres joueurs...')
      // Ici on afficherait l'écran d'attente
        }, 500)
  }
  
  private showGameResults(): void {
    const activePlayer = 'Alex'
    const playerAnswers = this.gameState.answers
    
    // Simuler les autres joueurs et leurs prédictions
    const otherPlayers = [
      {
        name: 'Marie',
        avatar: '🌸',
        predictions: { 1: 'A', 2: 'B', 3: 'B' },
        score: this.calculateScore(playerAnswers, { 1: 'A', 2: 'B', 3: 'B' })
      },
      {
        name: 'Tom',
        avatar: '⚡',
        predictions: { 1: 'A', 2: 'A', 3: 'A' },
        score: this.calculateScore(playerAnswers, { 1: 'A', 2: 'A', 3: 'A' })
      },
      {
        name: 'Sophie',
        avatar: '🦄',
        predictions: { 1: 'B', 2: 'B', 3: 'B' },
        score: this.calculateScore(playerAnswers, { 1: 'B', 2: 'B', 3: 'B' })
      }
    ]
    
    // Trier par score décroissant
    otherPlayers.sort((a, b) => b.score.total - a.score.total)
    
    this.container.innerHTML = `
      <div class="results-screen min-h-screen" style="background-color: #FEF6EC;">
        <!-- En-tête résultats -->
        <div class="bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-4">
          <div class="max-w-4xl mx-auto text-center">
            <img 
              src="${ATLCLogo}" 
              alt="A Tous Les Coups" 
              class="h-8 w-auto mx-auto mb-2"
            >
            <h1 class="text-xl font-bold text-gray-800">📊 Résultats du tour</h1>
            <p class="text-sm text-gray-600">Tour de ${activePlayer} • Thème: ${this.gameState.theme}</p>
          </div>
        </div>

        <div class="max-w-4xl mx-auto px-4 py-6 space-y-6">
          
          <!-- Réponses du joueur actif -->
          <div class="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-200">
            <div class="flex items-center mb-4">
              <div class="text-xl mr-2">🎯</div>
              <h2 class="text-lg font-bold text-gray-800">Réponses de ${activePlayer}</h2>
            </div>
            
            <div class="grid grid-cols-3 gap-3">
              ${[1, 2, 3].map(level => `
                <div class="text-center p-3 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                  <div class="text-lg font-bold text-blue-800">Niveau ${level}</div>
                  <div class="text-2xl my-1">${this.getLevelEmoji(level, playerAnswers[level])}</div>
                  <div class="text-sm font-bold ${playerAnswers[level] === 'A' ? 'text-blue-600' : 'text-purple-600'}">
                    Option ${playerAnswers[level]}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          
          <!-- Prédictions et scores des autres joueurs -->
          <div class="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-200">
            <div class="flex items-center mb-4">
              <div class="text-xl mr-2">🏆</div>
              <h2 class="text-lg font-bold text-gray-800">Prédictions et scores</h2>
            </div>
            
            <div class="space-y-3">
              ${otherPlayers.map((player, index) => `
                <div class="flex items-center justify-between p-4 bg-gradient-to-r ${
                  index === 0 ? 'from-yellow-50 to-yellow-100 border-yellow-300' : 
                  player.score.total > 1 ? 'from-green-50 to-green-100 border-green-300' : 
                  'from-gray-50 to-gray-100 border-gray-300'
                } rounded-xl border">
                  
                  <div class="flex items-center space-x-3">
                    <div class="text-2xl">${player.avatar}</div>
                    <div>
                      <div class="font-bold text-gray-800 flex items-center">
                        ${player.name}
                        ${index === 0 ? '<span class="ml-2 text-sm bg-yellow-500 text-white px-2 py-0.5 rounded-full">👑 Meilleur</span>' : ''}
                      </div>
                      <div class="text-xs text-gray-600">
                        Prédictions: ${Object.values(player.predictions).join(' • ')}
                      </div>
                    </div>
                  </div>
                  
                  <div class="text-right">
                    <div class="flex items-center space-x-2">
                      <div class="text-sm">
                        ${[1, 2, 3].map(level => `
                          <span class="${player.predictions[level] === playerAnswers[level] ? 'text-green-600' : 'text-red-500'}">
                            ${player.predictions[level] === playerAnswers[level] ? '✓' : '✗'}
                          </span>
                        `).join(' ')}
                      </div>
                      <div class="text-xl font-bold ${
                        player.score.total >= 3 ? 'text-green-600' : 
                        player.score.total >= 1 ? 'text-blue-600' : 'text-gray-500'
                      }">
                        ${player.score.total}pts
                      </div>
                    </div>
                    <div class="text-xs text-gray-600">
                      ${player.score.correct}/3 ${player.score.bonus ? '+1 bonus' : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          
          <!-- Récapitulatif du tour -->
          <div class="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-4 border border-purple-200">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-sm font-bold text-gray-800">Meilleure prédiction</div>
                <div class="text-xs text-gray-600">${otherPlayers[0].name} avec ${otherPlayers[0].score.total} points</div>
              </div>
              <div class="text-right">
                <div class="text-sm font-bold text-gray-800">Tour ${this.gameState.level || 1}/4</div>
                <div class="text-xs text-gray-600">Prochain: ${this.getNextPlayer()}</div>
              </div>
            </div>
          </div>
          
          <!-- Actions -->
          <div class="flex space-x-3">
            <button 
              id="back-to-menu-results"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-xl transition-colors"
            >
              ← Menu principal
            </button>
            <button 
              id="next-turn-btn"
              class="flex-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300"
            >
              ▶️ Tour suivant
            </button>
          </div>
          
        </div>
      </div>
    `
    
    this.setupResultsListeners()
  }
  
  private calculateScore(playerAnswers: any, predictions: any): { correct: number, bonus: number, total: number } {
    let correct = 0
    
    for (let level = 1; level <= 3; level++) {
      if (playerAnswers[level] === predictions[level]) {
        correct++
      }
    }
    
    const bonus = correct === 3 ? 1 : 0 // Bonus si tout est correct
    const total = correct + bonus
    
    return { correct, bonus, total }
  }
  
  private getLevelEmoji(level: number, answer: string): string {
    // Émojis basés sur les choix précédents
    if (level === 1) return answer === 'A' ? '🚗' : '🚇'
    if (level === 2) {
      if (this.gameState.answers[1] === 'A') {
        return answer === 'A' ? '📱' : '⚡'
      } else {
        return answer === 'A' ? '🏃' : '⏰'
      }
    }
    return answer === 'A' ? '😅' : '😎'
  }
  
  private getNextPlayer(): string {
    const players = ['Marie', 'Tom', 'Sophie']
    return players[Math.floor(Math.random() * players.length)]
  }
  
  private setupResultsListeners(): void {
    // Bouton retour au menu
    const backBtn = document.getElementById('back-to-menu-results')
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        // Reset de l'état du jeu
        this.gameState = null
        this.render()
      })
    }
    
    // Bouton tour suivant
    const nextTurnBtn = document.getElementById('next-turn-btn')
    if (nextTurnBtn) {
      nextTurnBtn.addEventListener('click', () => {
        // Reset pour nouveau tour
        this.gameState = {
          level: 1,
          answers: {},
          theme: 'Nouveau thème',
          currentRound: (this.gameState?.currentRound || 0) + 1
        }
        this.showGameScreen()
      })
    }
  }
  
  private setupAdvancedAccountListeners(): void {
    let selectedAvatar = '🙂'
    let currentUsername = ''
    let isUsernameValid = false
    
    // Générer les avatars initiaux
    this.generateAvatarGrid()
    this.generateUsernameSuggestions()
    
    // Sélection d'avatar
    const avatarGrid = document.getElementById('avatar-grid')
    if (avatarGrid) {
      avatarGrid.addEventListener('click', (e) => {
        const target = e.target as HTMLElement
        if (target.classList.contains('avatar-option')) {
          selectedAvatar = target.textContent || '🙂'
          this.updateSelectedAvatar(selectedAvatar)
        }
      })
    }
    
    // Générer un avatar aléatoire avec getAccountManager()
    const generateAvatarBtn = document.getElementById('generate-avatar-btn')
    if (generateAvatarBtn) {
      generateAvatarBtn.addEventListener('click', () => {
        selectedAvatar = getAccountManager().generateRandomAvatar()
        this.updateSelectedAvatar(selectedAvatar)
        this.generateAvatarGrid()
      })
    }
    
    // Validation du nom d'utilisateur avec getAccountManager()
    const usernameInput = document.getElementById('username-input') as HTMLInputElement
    if (usernameInput) {
      let validationTimeout: number
      
      usernameInput.addEventListener('input', (e) => {
        const value = (e.target as HTMLInputElement).value
        currentUsername = value
        
        // Débouncer la validation
        clearTimeout(validationTimeout)
        validationTimeout = setTimeout(() => {
          this.validateUsernameWithAccountManager(value)
        }, 500)
        
        this.updateContinueButton(currentUsername, selectedAvatar)
      })
      
      usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && isUsernameValid) {
          this.goToStep2(selectedAvatar, currentUsername)
        }
      })
    }
    
    // Suggestions de noms avec getAccountManager()
    const suggestionsList = document.getElementById('suggestions-list')
    if (suggestionsList) {
      suggestionsList.addEventListener('click', (e) => {
        const target = e.target as HTMLElement
        if (target.classList.contains('suggestion-btn')) {
          const suggestion = target.textContent || ''
          if (usernameInput) {
            usernameInput.value = suggestion
            currentUsername = suggestion
            this.validateUsernameWithAccountManager(suggestion)
          }
        }
      })
    }
    
    // Boutons navigation
    const backBtn = document.getElementById('back-from-account-btn')
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.render() // Retour au menu principal
      })
    }
    
    const continueBtn = document.getElementById('continue-account-btn')
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        if (isUsernameValid && selectedAvatar) {
          this.goToStep2(selectedAvatar, currentUsername)
        }
      })
    }
    
    const backToStep1Btn = document.getElementById('back-to-step1-btn')
    if (backToStep1Btn) {
      backToStep1Btn.addEventListener('click', () => {
        this.goToStep1()
      })
    }
    
    const createAccountBtn = document.getElementById('create-account-final-btn')
    if (createAccountBtn) {
      createAccountBtn.addEventListener('click', () => {
        this.createUserAccountWithManager(selectedAvatar, currentUsername)
      })
    }
    
    // Fonction pour mettre à jour l'état du bouton
    this.updateContinueButton = (username: string, avatar: string) => {
      const btn = document.getElementById('continue-account-btn')
      if (btn) {
        if (username.length >= 2 && avatar && isUsernameValid) {
          btn.classList.remove('opacity-50')
          btn.removeAttribute('disabled')
        } else {
          btn.classList.add('opacity-50')
          btn.setAttribute('disabled', 'true')
        }
      }
      isUsernameValid = username.length >= 2 // Mise à jour de l'état
    }
  }
  
  private validateUsername(username: string): void {
    const feedback = document.getElementById('username-feedback')
    const createBtn = document.getElementById('create-basic-btn')
    
    if (!feedback || !createBtn) return
    
    if (username.length < 2) {
      feedback.textContent = 'Le nom doit contenir au moins 2 caractères'
      feedback.className = 'mt-2 text-sm text-orange-600'
      createBtn.setAttribute('disabled', 'true')
    } else if (username.length > 20) {
      feedback.textContent = 'Le nom ne peut pas dépasser 20 caractères'
      feedback.className = 'mt-2 text-sm text-red-600'
      createBtn.setAttribute('disabled', 'true')
    } else {
      feedback.textContent = '✓ Nom d\'utilisateur valide'
      feedback.className = 'mt-2 text-sm text-green-600'
      createBtn.removeAttribute('disabled')
    }
  }
  
  private async handleCreateBasicAccount(username: string, avatar: string): Promise<void> {
    const loadingOverlay = document.getElementById('loading-overlay')
    const createBtn = document.getElementById('create-basic-btn')
    
    try {
      // Validation
      if (!username || username.length < 2) {
        alert('Veuillez saisir un nom d\'utilisateur valide (2-20 caractères)')
        return
      }
      
      if (loadingOverlay) loadingOverlay.classList.remove('hidden')
      if (createBtn) createBtn.setAttribute('disabled', 'true')
      
      // Créer un compte anonyme Firebase
      const auth = getFirebaseAuth()
      const userCredential = await signInAnonymously(auth)
      const user = userCredential.user
      
      // Créer le profil utilisateur
      const db = getFirebaseRealtimeDB()
      const userProfile = {
        id: user.uid,
        name: username.trim(),
        avatar: avatar,
        isOnline: true,
        lastSeen: Date.now(),
        friendsCount: 0,
        gamesPlayed: 0,
        totalScore: 0,
        createdAt: Date.now()
      }
      
      await set(ref(db, `users/${user.uid}`), userProfile)
      
      console.log('✅ Compte créé avec succès:', userProfile)
      
      // Succès !
      setTimeout(() => {
        if (loadingOverlay) loadingOverlay.classList.add('hidden')
        alert(`🎉 Bienvenue ${username} !\n\nTon compte a été créé avec succès. Tu peux maintenant créer des parties et ajouter des amis !`)
        this.render()
      }, 1500)
      
    } catch (error: any) {
      console.error('❌ Erreur lors de la création du compte:', error)
      
      if (loadingOverlay) loadingOverlay.classList.add('hidden')
      if (createBtn) createBtn.removeAttribute('disabled')
      
      alert(`❌ Erreur lors de la création du compte:\n${error.message || 'Erreur inconnue'}`)
    }
  }
  
  private showAccountCreationFormFull(): void {
    this.container.innerHTML = `
      <div class="account-creation-screen min-h-screen overflow-hidden relative" style="background-color: #FEF6EC;">
        <!-- Header -->
        <div class="text-center py-6 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
          <div class="flex justify-center items-center space-x-3 mb-2">
            <img 
              src="${ATLCLogo}" 
              alt="A Tous Les Coups" 
              class="h-10 w-auto"
            >
            <div>
              <h1 class="text-xl font-bold text-gray-800">Créer un compte</h1>
              <p class="text-sm text-gray-600">Rejoins la communauté et ajoute des amis !</p>
            </div>
          </div>
        </div>

        <div class="max-w-md mx-auto px-4 py-8">
          
          <!-- Étapes de création -->
          <div class="flex justify-center mb-8">
            <div class="flex items-center space-x-4">
              <div id="step1-indicator" class="flex items-center justify-center w-8 h-8 rounded-full bg-pink-500 text-white font-bold text-sm">
                1
              </div>
              <div class="w-8 h-0.5 bg-gray-300" id="progress-bar"></div>
              <div id="step2-indicator" class="flex items-center justify-center w-8 h-8 rounded-full bg-gray-300 text-gray-500 font-bold text-sm">
                2
              </div>
            </div>
          </div>
          
          <!-- Étape 1: Informations de base -->
          <div id="step1-content" class="space-y-6">
            
            <!-- Choix de l'avatar -->
            <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
              <div class="text-center mb-6">
                <div class="text-xl font-bold text-gray-800 mb-2">👤 Choisis ton avatar</div>
                <p class="text-sm text-gray-600">Sélectionne un emoji qui te représente</p>
              </div>
              
              <div class="flex justify-center mb-4">
                <div id="selected-avatar" class="text-6xl p-4 bg-gray-100 rounded-2xl border-2 border-dashed border-gray-300">
                  🙂
                </div>
              </div>
              
              <div class="grid grid-cols-6 gap-2 mb-4" id="avatar-grid">
                <!-- Les avatars seront générés dynamiquement -->
              </div>
              
              <button 
                id="generate-avatar-btn"
                class="w-full bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold py-2 px-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <span>🎲</span>
                <span>Générer un avatar aléatoire</span>
              </button>
            </div>
            
            <!-- Nom d'utilisateur -->
            <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
              <div class="mb-4">
                <label class="block text-lg font-bold text-gray-800 mb-2">
                  📝 Nom d'utilisateur
                </label>
                <p class="text-sm text-gray-600 mb-4">
                  Choisis un nom unique (2-20 caractères)
                </p>
                
                <div class="relative">
                  <input 
                    type="text" 
                    id="username-input"
                    placeholder="Ton nom d'utilisateur"
                    maxlength="20"
                    class="w-full p-4 text-lg border-2 border-gray-200 rounded-2xl focus:border-pink-500 focus:outline-none transition-all duration-300"
                  >
                  <div id="username-status" class="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <!-- Icône de statut sera ajoutée ici -->
                  </div>
                </div>
                
                <div id="username-feedback" class="mt-2 text-sm">
                  <!-- Messages de validation -->
                </div>
              </div>
              
              <!-- Suggestions -->
              <div id="username-suggestions" class="space-y-2">
                <p class="text-sm font-medium text-gray-700 mb-2">💡 Suggestions :</p>
                <div class="flex flex-wrap gap-2" id="suggestions-list">
                  <!-- Les suggestions seront générées -->
                </div>
              </div>
            </div>
            
            <!-- Boutons -->
            <div class="flex space-x-3">
              <button 
                id="back-from-account-btn"
                class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 rounded-2xl transition-all duration-300"
              >
                ← Retour
              </button>
              <button 
                id="continue-account-btn"
                class="flex-2 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 opacity-50"
                disabled
              >
                Continuer →
              </button>
            </div>
          </div>
          
          <!-- Étape 2: Confirmation -->
          <div id="step2-content" class="space-y-6 hidden">
            
            <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200">
              <div class="text-center">
                <div class="text-xl font-bold text-gray-800 mb-4">✨ Confirme ton profil</div>
                
                <div class="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-6 mb-6">
                  <div class="text-6xl mb-3" id="preview-avatar">🙂</div>
                  <div class="text-xl font-bold text-gray-800" id="preview-username">Nom d'utilisateur</div>
                  <div class="text-sm text-gray-600 mt-2">Nouveau membre • 0 amis</div>
                </div>
                
                <div class="text-left space-y-3 mb-6">
                  <div class="flex items-center text-sm text-gray-700">
                    <span class="text-green-500 mr-2">✅</span>
                    <span>Profil personnalisé créé</span>
                  </div>
                  <div class="flex items-center text-sm text-gray-700">
                    <span class="text-green-500 mr-2">✅</span>
                    <span>Possibilité d'ajouter des amis</span>
                  </div>
                  <div class="flex items-center text-sm text-gray-700">
                    <span class="text-green-500 mr-2">✅</span>
                    <span>Invitations directes aux parties</span>
                  </div>
                  <div class="flex items-center text-sm text-gray-700">
                    <span class="text-green-500 mr-2">✅</span>
                    <span>Statistiques de jeu sauvegardées</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="flex space-x-3">
              <button 
                id="back-to-step1-btn"
                class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 rounded-2xl"
              >
                ← Modifier
              </button>
              <button 
                id="create-account-btn"
                class="flex-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                🚀 Créer le compte
              </button>
            </div>
          </div>
          
        </div>
        
        <!-- Toast notifications -->
        <div id="toast-container" class="fixed top-4 right-4 space-y-2 z-50"></div>
        
        <!-- Loading overlay -->
        <div id="loading-overlay" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
          <div class="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 text-center">
            <div class="animate-spin text-4xl mb-4">⏳</div>
            <div class="text-lg font-bold text-gray-800 mb-2">Création du compte</div>
            <div class="text-sm text-gray-600">Veuillez patienter...</div>
          </div>
        </div>
      </div>
    `
    
    this.setupAccountCreationListeners()
  }
  
  private setupAccountCreationListeners(): void {
    let selectedAvatar = '🙂'
    let currentUsername = ''
    let isUsernameValid = false
    let step = 1
    
    // Générer les avatars initiaux
    this.generateAvatarGrid()
    this.generateUsernameSuggestions()
    
    // Les listeners pour account-btn sont déjà gérés dans render()
    
    // Sélection d'avatar
    const avatarGrid = document.getElementById('avatar-grid')
    if (avatarGrid) {
      avatarGrid.addEventListener('click', (e) => {
        const target = e.target as HTMLElement
        if (target.classList.contains('avatar-option')) {
          selectedAvatar = target.textContent || '🙂'
          this.updateSelectedAvatar(selectedAvatar)
        }
      })
    }
    
    // Générer un avatar aléatoire
    const generateAvatarBtn = document.getElementById('generate-avatar-btn')
    if (generateAvatarBtn) {
      generateAvatarBtn.addEventListener('click', () => {
        selectedAvatar = getAccountManager().generateRandomAvatar()
        this.updateSelectedAvatar(selectedAvatar)
        this.generateAvatarGrid() // Regénérer la grille avec de nouveaux avatars
      })
    }
    
    // Validation du nom d'utilisateur
    const usernameInput = document.getElementById('username-input') as HTMLInputElement
    if (usernameInput) {
      let validationTimeout: number
      
      usernameInput.addEventListener('input', (e) => {
        const value = (e.target as HTMLInputElement).value
        currentUsername = value
        
        // Débouncer la validation
        clearTimeout(validationTimeout)
        validationTimeout = setTimeout(() => {
          this.validateUsernameRealtime(value)
        }, 500)
        
        // Mise à jour immédiate de l'état du bouton
        this.updateContinueButton()
      })
      
      usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && isUsernameValid) {
          this.goToStep2(selectedAvatar, currentUsername)
        }
      })
    }
    
    // Suggestions de noms
    const suggestionsList = document.getElementById('suggestions-list')
    if (suggestionsList) {
      suggestionsList.addEventListener('click', (e) => {
        const target = e.target as HTMLElement
        if (target.classList.contains('suggestion-btn')) {
          const suggestion = target.textContent || ''
          if (usernameInput) {
            usernameInput.value = suggestion
            currentUsername = suggestion
            this.validateUsernameRealtime(suggestion)
          }
        }
      })
    }
    
    // Bouton retour depuis étape 1
    const backBtn = document.getElementById('back-from-account-btn')
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.render() // Retour au menu principal
      })
    }
    
    // Bouton continuer vers étape 2
    const continueBtn = document.getElementById('continue-account-btn')
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        if (isUsernameValid && selectedAvatar) {
          this.goToStep2(selectedAvatar, currentUsername)
        }
      })
    }
    
    // Bouton retour depuis étape 2
    const backToStep1Btn = document.getElementById('back-to-step1-btn')
    if (backToStep1Btn) {
      backToStep1Btn.addEventListener('click', () => {
        this.goToStep1()
      })
    }
    
    // Bouton créer le compte
    const createAccountBtn = document.getElementById('create-account-btn')
    if (createAccountBtn) {
      createAccountBtn.addEventListener('click', () => {
        this.createUserAccount(selectedAvatar, currentUsername)
      })
    }
    
    // Fonction interne pour mettre à jour l'état du bouton continuer
    this.updateContinueButton = () => {
      const btn = document.getElementById('continue-account-btn')
      if (btn) {
        if (currentUsername.length >= 2 && selectedAvatar) {
          btn.classList.remove('opacity-50')
          btn.removeAttribute('disabled')
        } else {
          btn.classList.add('opacity-50')
          btn.setAttribute('disabled', 'true')
        }
      }
    }
  }
  
  private updateContinueButton: () => void = () => {}
  
  private generateAvatarGrid(): void {
    const avatarGrid = document.getElementById('avatar-grid')
    if (!avatarGrid) return
    
    const avatars = [
      '😀', '😎', '🤩', '🥳', '😊', '😁', '🙂', '😉', '😇', '🥰',
      '😍', '🤗', '🤭', '🤔', '😋', '🤓', '🧐', '🤯', '🦄', '🐱',
      '🐶', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐸', '🚀', '⭐'
    ]
    
    avatarGrid.innerHTML = avatars.map(avatar => `
      <button class="avatar-option text-2xl p-2 bg-gray-100 hover:bg-pink-100 rounded-xl border-2 border-transparent hover:border-pink-300 transition-all duration-200 cursor-pointer">
        ${avatar}
      </button>
    `).join('')
  }
  
  private updateSelectedAvatar(avatar: string): void {
    const selectedAvatarEl = document.getElementById('selected-avatar')
    if (selectedAvatarEl) {
      selectedAvatarEl.textContent = avatar
      selectedAvatarEl.classList.remove('border-dashed', 'border-gray-300')
      selectedAvatarEl.classList.add('border-solid', 'border-pink-500', 'bg-pink-50')
    }
    
    // Mettre en surbrillance l'avatar sélectionné dans la grille
    const avatarOptions = document.querySelectorAll('.avatar-option')
    avatarOptions.forEach(option => {
      if (option.textContent === avatar) {
        option.classList.remove('border-transparent', 'bg-gray-100')
        option.classList.add('border-pink-500', 'bg-pink-100')
      } else {
        option.classList.remove('border-pink-500', 'bg-pink-100')
        option.classList.add('border-transparent', 'bg-gray-100')
      }
    })
  }
  
  private generateUsernameSuggestions(): void {
    const suggestionsList = document.getElementById('suggestions-list')
    if (!suggestionsList) return
    
    const suggestions = getAccountManager().generateUsernameSuggestions('Joueur')
    suggestionsList.innerHTML = suggestions.map(suggestion => `
      <button class="suggestion-btn bg-gray-100 hover:bg-pink-100 text-gray-700 hover:text-pink-800 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border-2 border-transparent hover:border-pink-300">
        ${suggestion}
      </button>
    `).join('')
  }
  
  private async validateUsernameRealtime(username: string): Promise<void> {
    const statusEl = document.getElementById('username-status')
    const feedbackEl = document.getElementById('username-feedback')
    
    if (!statusEl || !feedbackEl) return
    
    if (username.length === 0) {
      statusEl.innerHTML = ''
      feedbackEl.innerHTML = ''
      return
    }
    
    // Validation locale d'abord
    const validation = getAccountManager().validateAccountData({ displayName: username })
    
    if (!validation.isValid) {
      statusEl.innerHTML = '<span class="text-red-500 text-lg">❌</span>'
      feedbackEl.innerHTML = `<span class="text-red-600">${validation.errors[0]}</span>`
      return
    }
    
    // Vérification de disponibilité
    statusEl.innerHTML = '<div class="animate-spin text-lg">⏳</div>'
    feedbackEl.innerHTML = '<span class="text-blue-600">Vérification de la disponibilité...</span>'
    
    try {
      const isAvailable = await getAccountManager().isUsernameAvailable(username)
      
      if (isAvailable) {
        statusEl.innerHTML = '<span class="text-green-500 text-lg">✅</span>'
        feedbackEl.innerHTML = '<span class="text-green-600">Ce nom d\'utilisateur est disponible !</span>'
      } else {
        statusEl.innerHTML = '<span class="text-red-500 text-lg">❌</span>'
        feedbackEl.innerHTML = '<span class="text-red-600">Ce nom d\'utilisateur est déjà pris</span>'
        // Générer de nouvelles suggestions basées sur le nom saisi
        this.generateCustomSuggestions(username)
      }
    } catch (error) {
      statusEl.innerHTML = '<span class="text-orange-500 text-lg">⚠️</span>'
      feedbackEl.innerHTML = '<span class="text-orange-600">Impossible de vérifier la disponibilité</span>'
    }
  }
  
  private generateCustomSuggestions(baseName: string): void {
    const suggestionsList = document.getElementById('suggestions-list')
    if (!suggestionsList) return
    
    const suggestions = getAccountManager().generateUsernameSuggestions(baseName)
    suggestionsList.innerHTML = `
      <p class="text-sm font-medium text-gray-700 mb-2">💡 Essayez plutôt :</p>
      <div class="flex flex-wrap gap-2">
        ${suggestions.map(suggestion => `
          <button class="suggestion-btn bg-gray-100 hover:bg-pink-100 text-gray-700 hover:text-pink-800 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border-2 border-transparent hover:border-pink-300">
            ${suggestion}
          </button>
        `).join('')}
      </div>
    `
  }
  
  private goToStep2(avatar: string, username: string): void {
    // Masquer étape 1
    const step1 = document.getElementById('step1-content')
    const step2 = document.getElementById('step2-content')
    
    if (step1 && step2) {
      step1.classList.add('hidden')
      step2.classList.remove('hidden')
    }
    
    // Mettre à jour les indicateurs d'étapes
    const step1Indicator = document.getElementById('step1-indicator')
    const step2Indicator = document.getElementById('step2-indicator')
    const progressBar = document.getElementById('progress-bar')
    
    if (step1Indicator && step2Indicator && progressBar) {
      step1Indicator.classList.remove('bg-pink-500', 'text-white')
      step1Indicator.classList.add('bg-green-500', 'text-white')
      step1Indicator.innerHTML = '✓'
      
      step2Indicator.classList.remove('bg-gray-300', 'text-gray-500')
      step2Indicator.classList.add('bg-pink-500', 'text-white')
      
      progressBar.classList.remove('bg-gray-300')
      progressBar.classList.add('bg-green-500')
    }
    
    // Mettre à jour l'aperçu
    const previewAvatar = document.getElementById('preview-avatar')
    const previewUsername = document.getElementById('preview-username')
    
    if (previewAvatar && previewUsername) {
      previewAvatar.textContent = avatar
      previewUsername.textContent = username
    }
  }
  
  private goToStep1(): void {
    const step1 = document.getElementById('step1-content')
    const step2 = document.getElementById('step2-content')
    
    if (step1 && step2) {
      step1.classList.remove('hidden')
      step2.classList.add('hidden')
    }
    
    // Remettre les indicateurs d'étapes
    const step1Indicator = document.getElementById('step1-indicator')
    const step2Indicator = document.getElementById('step2-indicator')
    const progressBar = document.getElementById('progress-bar')
    
    if (step1Indicator && step2Indicator && progressBar) {
      step1Indicator.classList.remove('bg-green-500')
      step1Indicator.classList.add('bg-pink-500', 'text-white')
      step1Indicator.innerHTML = '1'
      
      step2Indicator.classList.remove('bg-pink-500', 'text-white')
      step2Indicator.classList.add('bg-gray-300', 'text-gray-500')
      
      progressBar.classList.remove('bg-green-500')
      progressBar.classList.add('bg-gray-300')
    }
  }
  
  private async createUserAccount(avatar: string, username: string): Promise<void> {
    const loadingOverlay = document.getElementById('loading-overlay')
    const createBtn = document.getElementById('create-account-btn')
    
    if (loadingOverlay && createBtn) {
      loadingOverlay.classList.remove('hidden')
      createBtn.disabled = true
    }
    
    try {
      const accountData: AccountCreationData = {
        displayName: username.trim(),
        avatar: avatar
      }
      
      const userProfile: UserProfile = await getAccountManager().createAccount(accountData)
      
      // Succès !
      this.showToast(`Bienvenue ${userProfile.name} ! 🎉`, 'success')
      
      setTimeout(() => {
        if (loadingOverlay) {
          loadingOverlay.classList.add('hidden')
        }
        
        // Retourner au menu principal avec le compte créé
        this.render()
        this.showToast('Compte créé avec succès ! Tu peux maintenant créer des parties.', 'info')
      }, 2000)
      
    } catch (error) {
      console.error('❌ Erreur lors de la création du compte:', error)
      
      if (loadingOverlay) {
        loadingOverlay.classList.add('hidden')
      }
      
      if (createBtn) {
        createBtn.disabled = false
      }
      
      this.showToast(
        error instanceof Error ? error.message : 'Erreur lors de la création du compte',
        'error'
      )
    }
  }
  
  private setupLobbyListeners(gameCode: string, gameLink: string, hostName: string, config: any): void {
    // Copier le lien du salon
    const copyCodeBtn = document.getElementById('copy-code-btn')
    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(gameLink).then(() => {
          this.showToast('Lien du salon copié !', 'success')
        }).catch(() => {
          // Fallback pour les navigateurs sans support
          const textArea = document.createElement('textarea')
          textArea.value = gameLink
          document.body.appendChild(textArea)
          textArea.select()
          document.execCommand('copy')
          document.body.removeChild(textArea)
          this.showToast('Lien du salon copié !', 'success')
        })
      })
    }
    
    // Partager le lien
    const shareLinkBtn = document.getElementById('share-link-btn')
    if (shareLinkBtn) {
      shareLinkBtn.addEventListener('click', () => {
        if (navigator.share) {
          navigator.share({
            title: 'A Tous Les Coups - Rejoins ma partie !',
            text: `Rejoins ma partie avec le code ${gameCode}`,
            url: gameLink
          }).then(() => {
            this.showToast('Lien partagé !', 'success')
          }).catch(() => {
            this.copyLink(gameLink)
          })
        } else {
          this.copyLink(gameLink)
        }
      })
    }
    
    // Actualiser la liste des joueurs
    const refreshBtn = document.getElementById('refresh-players-btn')
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        this.refreshPlayersList()
      })
    }
    
    // Quitter le salon
    const leaveBtn = document.getElementById('leave-lobby-btn')
    if (leaveBtn) {
      leaveBtn.addEventListener('click', () => {
        if (confirm('Es-tu sûr de vouloir quitter le salon ?')) {
          this.render() // Retour à l'écran d'accueil
        }
      })
    }
    
    // Lancer la partie
    const startGameBtn = document.getElementById('start-game-btn')
    if (startGameBtn) {
      startGameBtn.addEventListener('click', () => {
        this.handleStartGame(config)
      })
    }
    
    // Simulation d'ajout de joueurs (pour démonstration)
    this.simulatePlayersJoining()
  }
  
  private copyLink(gameLink: string): void {
    navigator.clipboard.writeText(gameLink).then(() => {
      this.showToast('Lien copié !', 'success')
    }).catch(() => {
      // Fallback
      const textArea = document.createElement('textarea')
      textArea.value = gameLink
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      this.showToast('Lien copié !', 'success')
    })
  }
  
  private refreshPlayersList(): void {
    const refreshBtn = document.getElementById('refresh-players-btn')
    if (refreshBtn) {
      refreshBtn.innerHTML = '<span class="text-lg animate-spin">🔄</span>'
      
      setTimeout(() => {
        refreshBtn.innerHTML = '<span class="text-lg">🔄</span>'
        this.showToast('Liste actualisée', 'info')
      }, 1000)
    }
  }
  
  private handleStartGame(config: any): void {
    const currentPlayersCount = this.getCurrentPlayersCount()
    const maxPlayers = config.maxPlayers
    const minPlayers = 3 // Minimum requis pour "A Tous Les Coups"
    
    if (currentPlayersCount < minPlayers) {
      this.showConfirmationDialog(
        'Pas assez de joueurs',
        `Il faut au moins ${minPlayers} joueurs pour commencer une partie. Actuellement : ${currentPlayersCount} joueur(s).`,
        'Attendre des joueurs',
        null,
        'error'
      )
      return
    }
    
    if (currentPlayersCount < maxPlayers) {
      this.showConfirmationDialog(
        'Tous les joueurs ne sont pas là',
        `${currentPlayersCount}/${maxPlayers} joueurs présents. Veux-tu commencer quand même ?`,
        'Commencer maintenant',
        () => {
          this.startGameNow(config)
        },
        'warning'
      )
    } else {
      // Tous les joueurs sont là
      this.startGameNow(config)
    }
  }
  
  private getCurrentPlayersCount(): number {
    // Dans une vraie implémentation, ceci viendrait de Firebase
    // Pour la démonstration, on simule avec un nombre aléatoire
    return Math.floor(Math.random() * 3) + 1 // 1-3 joueurs
  }
  
  private startGameNow(config: any): void {
    const startBtn = document.getElementById('start-game-btn')
    if (startBtn) {
      startBtn.innerHTML = '<span>🚀</span><span>Lancement...</span>'
      startBtn.classList.add('animate-pulse')
      
      setTimeout(() => {
        this.showToast('Partie lancée ! 🎮', 'success')
        // TODO: Naviguer vers l'écran de jeu
        console.log('🎮 Partie lancée avec config:', config)
      }, 2000)
    }
  }
  
  private showConfirmationDialog(title: string, message: string, confirmText: string, onConfirm: (() => void) | null, type: 'info' | 'warning' | 'error' = 'info'): void {
    const iconMap = {
      info: '💡',
      warning: '⚠️',
      error: '❌'
    }
    
    const colorMap = {
      info: 'from-blue-500 to-cyan-500',
      warning: 'from-orange-500 to-red-500',
      error: 'from-red-500 to-pink-500'
    }
    
    const modal = document.createElement('div')
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'
    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-scale-in">
        <div class="text-center mb-6">
          <div class="text-6xl mb-4">${iconMap[type]}</div>
          <h3 class="text-xl font-bold text-gray-900 mb-3">${title}</h3>
          <p class="text-gray-600 leading-relaxed">${message}</p>
        </div>
        
        <div class="flex space-x-3">
          <button 
            id="modal-cancel" 
            class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-2xl transition-all duration-300"
          >
            Annuler
          </button>
          ${onConfirm ? `
            <button 
              id="modal-confirm" 
              class="flex-2 bg-gradient-to-r ${colorMap[type]} text-white font-bold py-3 px-6 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              ${confirmText}
            </button>
          ` : ''}
        </div>
      </div>
    `
    
    document.body.appendChild(modal)
    
    // Event listeners
    const cancelBtn = modal.querySelector('#modal-cancel')
    cancelBtn?.addEventListener('click', () => {
      document.body.removeChild(modal)
    })
    
    if (onConfirm) {
      const confirmBtn = modal.querySelector('#modal-confirm')
      confirmBtn?.addEventListener('click', () => {
        document.body.removeChild(modal)
        onConfirm()
      })
    }
  }
  
  private showToast(message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info'): void {
    const container = document.getElementById('toast-container')
    if (!container) return
    
    const iconMap = {
      success: '✅',
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌'
    }
    
    const colorMap = {
      success: 'bg-green-500',
      info: 'bg-blue-500',
      warning: 'bg-orange-500',
      error: 'bg-red-500'
    }
    
    const toast = document.createElement('div')
    toast.className = `${colorMap[type]} text-white px-4 py-3 rounded-2xl shadow-lg flex items-center space-x-2 animate-slide-in`
    toast.innerHTML = `
      <span>${iconMap[type]}</span>
      <span class="font-medium">${message}</span>
    `
    
    container.appendChild(toast)
    
    // Supprimer le toast après 3 secondes
    setTimeout(() => {
      toast.classList.add('animate-fade-out')
      setTimeout(() => {
        if (container.contains(toast)) {
          container.removeChild(toast)
        }
      }, 300)
    }, 3000)
  }
  
  private simulatePlayersJoining(): void {
    // Simulation d'ajout de joueurs après quelques secondes (pour démonstration)
    const players = ['Marie', 'Tom', 'Sophie', 'Lucas', 'Emma']
    let playerIndex = 0
    
    const addPlayer = () => {
      if (playerIndex < players.length && Math.random() > 0.5) {
        setTimeout(() => {
          this.showToast(`${players[playerIndex]} a rejoint la partie !`, 'success')
          this.updatePlayersCount(playerIndex + 2) // +1 pour l'hôte, +1 pour ce joueur
          playerIndex++
          if (playerIndex < players.length) {
            addPlayer()
          }
        }, Math.random() * 5000 + 3000) // Entre 3 et 8 secondes
      }
    }
    
    addPlayer()
  }
  
  private updatePlayersCount(count: number): void {
    const countElement = document.getElementById('current-players-count')
    if (countElement) {
      countElement.textContent = count.toString()
    }
  }

  private showDetailedRules(): void {
    // Modal avec règles détaillées
    const modal = document.createElement('div')
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div class="p-6">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-2xl font-bold text-gray-900">📖 Règles détaillées</h3>
            <button id="close-modal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
          </div>
          
          <div class="space-y-4">
            ${GAME_CONFIG.rules.map((rule, index) => `
              <div class="border-l-4 border-blue-500 pl-4">
                <h4 class="font-semibold text-gray-900 mb-2">Règle ${index + 1}</h4>
                <p class="text-gray-700">${rule}</p>
              </div>
            `).join('')}
          </div>
          
          <div class="mt-8 pt-6 border-t border-gray-200">
            <h4 class="font-semibold text-gray-900 mb-3">💡 Conseils pour bien jouer</h4>
            <ul class="text-gray-700 space-y-2 text-sm">
              <li>• Assurez-vous d'avoir une bonne connexion internet</li>
              <li>• Jouez dans un environnement calme pour mieux vous concentrer</li>
              <li>• N'hésitez pas à communiquer avec les autres joueurs</li>
              <li>• Amusez-vous, c'est le plus important !</li>
            </ul>
          </div>
        </div>
      </div>
    `

    document.body.appendChild(modal)

    // Fermer la modal
    const closeBtn = modal.querySelector('#close-modal')
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        document.body.removeChild(modal)
      })
    }

    // Fermer en cliquant à l'extérieur
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal)
      }
    })
  }

  /**
   * Nettoyer les ressources
   */
  destroy(): void {
    // Nettoyer l'interval de loading
    if (this.loadingInterval) {
      clearInterval(this.loadingInterval)
      this.loadingInterval = null
    }
  }
  
  private setupSimpleAccountForm(): void {
    let selectedAvatar = '🎮'
    let playerName = ''
    
    // Sélection d'avatar
    const avatarChoices = document.querySelectorAll('.avatar-choice')
    avatarChoices.forEach(choice => {
      choice.addEventListener('click', () => {
        selectedAvatar = choice.getAttribute('data-emoji') || '🎮'
        
        // Mise à jour visuelle
        avatarChoices.forEach(c => {
          c.classList.remove('border-pink-500', 'bg-pink-100')
          c.classList.add('border-transparent', 'bg-gray-100')
        })
        choice.classList.remove('border-transparent', 'bg-gray-100')
        choice.classList.add('border-pink-500', 'bg-pink-100')
        
        const selectedDisplay = document.getElementById('selected-avatar')
        if (selectedDisplay) {
          selectedDisplay.textContent = selectedAvatar
        }
        
        this.checkSimpleFormValidity(playerName, selectedAvatar)
      })
    })
    
    // Validation du nom
    const nameInput = document.getElementById('player-name') as HTMLInputElement
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        playerName = nameInput.value
        this.validateSimpleName(playerName)
        this.checkSimpleFormValidity(playerName, selectedAvatar)
      })
    }
    
    // Boutons
    const backBtn = document.getElementById('back-simple')
    if (backBtn) {
      backBtn.addEventListener('click', () => this.render())
    }
    
    const createBtn = document.getElementById('create-simple')
    if (createBtn) {
      createBtn.addEventListener('click', () => {
        this.handleSimpleAccountCreation(playerName, selectedAvatar)
      })
    }
  }
  
  private validateSimpleName(name: string): void {
    const statusDiv = document.getElementById('name-status')
    if (!statusDiv) return
    
    if (name.length === 0) {
      statusDiv.textContent = ''
    } else if (name.length < 2) {
      statusDiv.textContent = '⚠️ Minimum 2 caractères'
      statusDiv.className = 'mt-2 text-sm text-orange-600'
    } else if (name.length > 20) {
      statusDiv.textContent = '❌ Maximum 20 caractères'  
      statusDiv.className = 'mt-2 text-sm text-red-600'
    } else {
      statusDiv.textContent = '✅ Nom valide'
      statusDiv.className = 'mt-2 text-sm text-green-600'
    }
  }
  
  private checkSimpleFormValidity(name: string, avatar: string): void {
    const createBtn = document.getElementById('create-simple')
    if (!createBtn) return
    
    if (name.length >= 2 && name.length <= 20 && avatar) {
      createBtn.classList.remove('opacity-50')
      createBtn.removeAttribute('disabled')
    } else {
      createBtn.classList.add('opacity-50')
      createBtn.setAttribute('disabled', 'true')
    }
  }
  
  private async handleSimpleAccountCreation(name: string, avatar: string): Promise<void> {
    const loading = document.getElementById('account-loading')
    const createBtn = document.getElementById('create-simple')
    
    try {
      if (loading) loading.classList.remove('hidden')
      if (createBtn) createBtn.setAttribute('disabled', 'true')
      
      console.log('🚀 Création de profil pour:', { name, avatar })
      
      // Créer un compte Firebase anonyme
      const auth = getFirebaseAuth()
      const userCredential = await signInAnonymously(auth)
      const user = userCredential.user
      
      // Créer le profil utilisateur
      const db = getFirebaseRealtimeDB()
      const userProfile = {
        id: user.uid,
        name: name.trim(),
        avatar: avatar,
        isOnline: true,
        lastSeen: Date.now(),
        friendsCount: 0,
        gamesPlayed: 0,
        totalScore: 0,
        createdAt: Date.now()
      }
      
      await set(ref(db, `users/${user.uid}`), userProfile)
      
      console.log('✅ Profil créé avec succès:', userProfile)
      
      // Succès
      setTimeout(() => {
        if (loading) loading.classList.add('hidden')
        alert(`🎉 Bienvenue ${name} !\n\nTon profil a été créé. Tu peux maintenant créer des parties et ajouter des amis !`)
        this.render()
      }, 1500)
      
    } catch (error: any) {
      console.error('❌ Erreur création profil:', error)
      
      if (loading) loading.classList.add('hidden')
      if (createBtn) createBtn.removeAttribute('disabled')
      
      alert(`❌ Erreur :\n${error.message || 'Erreur inconnue'}`)
    }
  }
  
  private createSimpleAccountForm(): void {
    console.log('📧 Formulaire simple de création de compte')
    
    this.container.innerHTML = `
      <div style="background-color: #FEF6EC; min-height: 100vh; padding: 20px;">
        <!-- Header simple -->
        <div style="text-align: center; padding: 20px 0; border-bottom: 1px solid #ddd; background: rgba(255,255,255,0.8); margin-bottom: 30px; border-radius: 15px;">
          <h1 style="font-size: 1.5rem; font-weight: bold; color: #333; margin: 0 0 10px 0;">🎮 Créer ton profil</h1>
          <p style="color: #666; margin: 0;">Personnalise ton expérience de jeu</p>
        </div>

        <!-- Formulaire -->
        <div style="max-width: 400px; margin: 0 auto;">
          <div style="background: rgba(255,255,255,0.8); border-radius: 20px; padding: 30px; border: 1px solid #ddd;">
            
            <!-- Avatar -->
            <div style="text-align: center; margin-bottom: 25px;">
              <label style="display: block; font-weight: bold; margin-bottom: 15px;">Choisis ton avatar</label>
              <div id="chosen-avatar" style="font-size: 3rem; margin-bottom: 15px; padding: 15px; background: #f8f9fa; border-radius: 10px; display: inline-block;">🎮</div>
              <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
                ${['😀', '😎', '🤩', '🥳', '😊', '🤗', '🦄', '🚀', '⭐', '🎯', '🎮', '🔥'].map(emoji => `
                  <button class="simple-avatar" data-emoji="${emoji}" style="font-size: 1.5rem; padding: 10px; background: #f1f1f1; border: 2px solid transparent; border-radius: 8px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='#fce7f3'; this.style.borderColor='#ec4899'" onmouseout="this.style.background='#f1f1f1'; this.style.borderColor='transparent'">${emoji}</button>
                `).join('')}
              </div>
            </div>
            
            <!-- Nom -->
            <div style="margin-bottom: 25px;">
              <label style="display: block; font-weight: bold; margin-bottom: 8px;">Ton nom de joueur</label>
              <input 
                type="text" 
                id="simple-name"
                placeholder="Saisis ton nom (2-20 caractères)"
                maxlength="20"
                style="width: 100%; padding: 12px; font-size: 1rem; border: 2px solid #ddd; border-radius: 8px; box-sizing: border-box;"
                onfocus="this.style.borderColor='#ec4899'"
                onblur="this.style.borderColor='#ddd'"
              >
              <div id="simple-status" style="margin-top: 8px; font-size: 0.875rem;"></div>
            </div>
            
            <!-- Boutons -->
            <div style="display: flex; gap: 15px;">
              <button 
                id="simple-back"
                style="flex: 1; padding: 12px; background: #e5e7eb; color: #374151; font-weight: bold; border: none; border-radius: 8px; cursor: pointer; transition: background 0.2s;"
                onmouseover="this.style.background='#d1d5db'"
                onmouseout="this.style.background='#e5e7eb'"
              >
                ← Retour
              </button>
              <button 
                id="simple-create"
                style="flex: 2; padding: 12px 24px; background: linear-gradient(to right, #ec4899, #f97316); color: white; font-weight: bold; border: none; border-radius: 8px; cursor: pointer; opacity: 0.5; transition: all 0.2s;"
                disabled
              >
                🚀 Créer mon profil
              </button>
            </div>
            
          </div>
        </div>
      </div>
    `
    
    this.setupDirectAccountHandlers()
  }
  
  private setupDirectAccountHandlers(): void {
    let currentAvatar = '🎮'
    let currentName = ''
    
    // Avatars
    const avatarBtns = document.querySelectorAll('.simple-avatar')
    avatarBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        currentAvatar = btn.getAttribute('data-emoji') || '🎮'
        const display = document.getElementById('chosen-avatar')
        if (display) display.textContent = currentAvatar
        
        // Reset visual state
        avatarBtns.forEach(b => {
          (b as HTMLElement).style.background = '#f1f1f1'
          ;(b as HTMLElement).style.borderColor = 'transparent'
        })
        ;(btn as HTMLElement).style.background = '#fce7f3'
        ;(btn as HTMLElement).style.borderColor = '#ec4899'
        
        this.updateSimpleButton(currentName, currentAvatar)
      })
    })
    
    // Name input
    const nameInput = document.getElementById('simple-name') as HTMLInputElement
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        currentName = nameInput.value
        this.validateSimpleInput(currentName)
        this.updateSimpleButton(currentName, currentAvatar)
      })
    }
    
    // Buttons
    document.getElementById('simple-back')?.addEventListener('click', () => this.render())
    document.getElementById('simple-create')?.addEventListener('click', () => {
      this.executeSimpleAccountCreation(currentName, currentAvatar)
    })
  }
  
  private validateSimpleInput(name: string): void {
    const status = document.getElementById('simple-status')
    if (!status) return
    
    if (name.length < 2) {
      status.textContent = name.length === 0 ? '' : '⚠️ Minimum 2 caractères'
      status.style.color = '#f59e0b'
    } else if (name.length > 20) {
      status.textContent = '❌ Maximum 20 caractères'
      status.style.color = '#ef4444'
    } else {
      status.textContent = '✅ Nom valide'
      status.style.color = '#10b981'
    }
  }
  
  private updateSimpleButton(name: string, avatar: string): void {
    const btn = document.getElementById('simple-create') as HTMLButtonElement
    if (!btn) return
    
    if (name.length >= 2 && name.length <= 20 && avatar) {
      btn.style.opacity = '1'
      btn.disabled = false
    } else {
      btn.style.opacity = '0.5'  
      btn.disabled = true
    }
  }
  
  private async executeSimpleAccountCreation(name: string, avatar: string): Promise<void> {
    try {
      console.log('🚀 Création directe:', { name, avatar })
      
      const btn = document.getElementById('simple-create') as HTMLButtonElement
      if (btn) {
        btn.textContent = '⏳ Création...'
        btn.disabled = true
      }
      
      // Firebase direct
      const auth = getFirebaseAuth()
      const userCredential = await signInAnonymously(auth)
      const user = userCredential.user
      
      const db = getFirebaseRealtimeDB()
      await set(ref(db, `users/${user.uid}`), {
        id: user.uid,
        name: name.trim(),
        avatar: avatar,
        isOnline: true,
        lastSeen: Date.now(),
        friendsCount: 0,
        gamesPlayed: 0,
        totalScore: 0,
        createdAt: Date.now()
      })
      
      alert(`🎉 Bienvenue ${name} !\n\nTon profil a été créé avec succès !`)
      this.render()
      
    } catch (error: any) {
      console.error('❌ Erreur:', error)
      alert(`❌ Erreur: ${error.message}`)
      
      const btn = document.getElementById('simple-create') as HTMLButtonElement
      if (btn) {
        btn.textContent = '🚀 Créer mon profil'
        btn.disabled = false
      }
    }
  }
  
  private showAuthScreen(): void {
    this.container.innerHTML = `
      <div style="background-color: #FEF6EC; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px;">
        <div style="max-width: 450px; width: 100%;">
          
          <!-- Logo et titre -->
          <div style="text-align: center; margin-bottom: 40px;">
            <img src="${ATLCLogo}" alt="A Tous Les Coups" style="height: 120px; width: auto; margin: 0 auto 20px;">
            <h1 style="font-size: 1.5rem; font-weight: bold; color: #333; margin: 0 0 10px 0;">Bienvenue !</h1>
            <p style="color: #666; margin: 0;">Choisis comment tu veux jouer</p>
          </div>
          
          <!-- Options d'authentification -->
          <div style="display: flex; flex-direction: column; gap: 15px;">
            
            <!-- Continuer en anonyme -->
            <button 
              id="auth-anonymous"
              style="background: linear-gradient(to right, #10b981, #059669); color: white; font-weight: bold; padding: 20px; border: none; border-radius: 15px; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"
              onmouseover="this.style.transform='scale(1.02)'; this.style.boxShadow='0 6px 12px rgba(0,0,0,0.15)'"
              onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 4px 6px rgba(0,0,0,0.1)'"
            >
              <div style="display: flex; align-items: center; justify-content: center; gap: 12px;">
                <span style="font-size: 2rem;">👤</span>
                <div style="text-align: left;">
                  <div style="font-size: 1.1rem;">Continuer en anonyme</div>
                  <div style="font-size: 0.875rem; opacity: 0.9;">Jouer rapidement sans compte</div>
                </div>
              </div>
            </button>
            
            <!-- Créer un compte -->
            <button 
              id="auth-create"
              style="background: linear-gradient(to right, #ec4899, #f97316); color: white; font-weight: bold; padding: 20px; border: none; border-radius: 15px; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"
              onmouseover="this.style.transform='scale(1.02)'; this.style.boxShadow='0 6px 12px rgba(0,0,0,0.15)'"
              onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 4px 6px rgba(0,0,0,0.1)'"
            >
              <div style="display: flex; align-items: center; justify-content: center; gap: 12px;">
                <span style="font-size: 2rem;">📧</span>
                <div style="text-align: left;">
                  <div style="font-size: 1.1rem;">Créer un compte</div>
                  <div style="font-size: 0.875rem; opacity: 0.9;">Email + mot de passe • Sauvegarde garantie</div>
                </div>
              </div>
            </button>
            
            <!-- Se connecter -->
            <button 
              id="auth-login"
              style="background: rgba(255,255,255,0.8); color: #374151; font-weight: bold; padding: 15px; border: 2px solid #d1d5db; border-radius: 15px; cursor: pointer; transition: all 0.3s;"
              onmouseover="this.style.background='rgba(255,255,255,1)'; this.style.borderColor='#ec4899'"
              onmouseout="this.style.background='rgba(255,255,255,0.8)'; this.style.borderColor='#d1d5db'"
            >
              <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
                <span style="font-size: 1.5rem;">🔑</span>
                <span>J'ai déjà un compte</span>
              </div>
            </button>
            
          </div>
          
          <!-- Avantages du compte -->
          <div style="margin-top: 30px; padding: 20px; background: rgba(255,255,255,0.6); border-radius: 15px; border: 1px solid #e5e7eb;">
            <div style="font-size: 0.875rem; font-weight: bold; color: #374151; margin-bottom: 12px;">✨ Avec un compte :</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.8rem; color: #6b7280;">
              <div>✓ Sauvegarde des stats</div>
              <div>✓ Multi-appareils</div>
              <div>✓ Système d'amis</div>
              <div>✓ Récupération possible</div>
            </div>
          </div>
          
        </div>
      </div>
    `
    
    this.setupAuthScreenListeners()
  }
  
  private setupAuthScreenListeners(): void {
    // Continuer en anonyme
    document.getElementById('auth-anonymous')?.addEventListener('click', () => {
      this.handleAnonymousAuth()
    })
    
    // Créer un compte
    document.getElementById('auth-create')?.addEventListener('click', () => {
      this.showEmailAccountCreation()
    })
    
    // Se connecter
    document.getElementById('auth-login')?.addEventListener('click', () => {
      this.showEmailLogin()
    })
  }
  
  private async handleAnonymousAuth(): Promise<void> {
    try {
      const btn = document.getElementById('auth-anonymous')
      if (btn) {
        btn.textContent = '⏳ Connexion...'
        btn.setAttribute('disabled', 'true')
      }
      
      console.log('👤 Connexion anonyme')
      
      // Créer un compte anonyme Firebase
      const auth = getFirebaseAuth()
      await signInAnonymously(auth)
      
      console.log('✅ Connecté en anonyme')
      
      // Passer aux règles
      this.render()
      
    } catch (error: any) {
      console.error('❌ Erreur connexion anonyme:', error)
      alert(`❌ Erreur: ${error.message}`)
      
      const btn = document.getElementById('auth-anonymous')
      if (btn) {
        btn.textContent = '👤 Continuer en anonyme'
        btn.removeAttribute('disabled')
      }
    }
  }
  
  private showEmailAccountCreation(): void {
    this.container.innerHTML = `
      <div style="background-color: #FEF6EC; min-height: 100vh; padding: 20px;">
        <div style="max-width: 450px; margin: 0 auto;">
          
          <!-- Header -->
          <div style="text-align: center; padding: 20px 0; margin-bottom: 30px;">
            <img src="${ATLCLogo}" alt="A Tous Les Coups" style="height: 60px; width: auto; margin: 0 auto 15px;">
            <h1 style="font-size: 1.5rem; font-weight: bold; color: #333;">📧 Créer un compte</h1>
            <p style="color: #666; font-size: 0.9rem;">Sauvegarde tes statistiques et retrouve ton compte</p>
          </div>
          
          <!-- Formulaire -->
          <div style="background: rgba(255,255,255,0.9); border-radius: 20px; padding: 25px; border: 1px solid #ddd;">
            
            <!-- Email -->
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-weight: bold; margin-bottom: 8px; color: #374151;">📧 Email</label>
              <input 
                type="email" 
                id="email-create"
                placeholder="ton@email.com"
                style="width: 100%; padding: 12px; border: 2px solid #d1d5db; border-radius: 10px; font-size: 1rem; box-sizing: border-box;"
                onfocus="this.style.borderColor='#ec4899'"
                onblur="this.style.borderColor='#d1d5db'"
              >
            </div>
            
            <!-- Mot de passe -->
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-weight: bold; margin-bottom: 8px; color: #374151;">🔒 Mot de passe</label>
              <input 
                type="password" 
                id="password-create"
                placeholder="Minimum 6 caractères"
                style="width: 100%; padding: 12px; border: 2px solid #d1d5db; border-radius: 10px; font-size: 1rem; box-sizing: border-box;"
                onfocus="this.style.borderColor='#ec4899'"
                onblur="this.style.borderColor='#d1d5db'"
              >
            </div>
            
            <!-- Nom de joueur -->
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-weight: bold; margin-bottom: 8px; color: #374151;">👤 Nom de joueur</label>
              <input 
                type="text" 
                id="username-create"
                placeholder="Ton pseudo (2-20 caractères)"
                maxlength="20"
                style="width: 100%; padding: 12px; border: 2px solid #d1d5db; border-radius: 10px; font-size: 1rem; box-sizing: border-box;"
                onfocus="this.style.borderColor='#ec4899'"
                onblur="this.style.borderColor='#d1d5db'"
              >
            </div>
            
            <!-- Avatar -->
            <div style="margin-bottom: 25px;">
              <label style="display: block; font-weight: bold; margin-bottom: 8px; color: #374151;">😊 Avatar</label>
              <div id="email-avatar-display" style="text-align: center; font-size: 3rem; margin-bottom: 10px;">🎮</div>
              <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px;">
                ${['😀', '😎', '🤩', '🥳', '😊', '🤗', '🦄', '🚀', '⭐', '🎯', '🎮', '🔥'].map(emoji => `
                  <button class="email-avatar" data-emoji="${emoji}" style="font-size: 1.5rem; padding: 8px; background: #f3f4f6; border: 2px solid transparent; border-radius: 8px; cursor: pointer;" onmouseover="this.style.background='#fce7f3'; this.style.borderColor='#ec4899'" onmouseout="this.style.background='#f3f4f6'; this.style.borderColor='transparent'">${emoji}</button>
                `).join('')}
              </div>
            </div>
            
            <div id="email-status" style="margin-bottom: 15px; font-size: 0.875rem;"></div>
            
            <!-- Boutons -->
            <div style="display: flex; gap: 12px;">
              <button 
                id="email-back"
                style="flex: 1; padding: 12px; background: #e5e7eb; color: #374151; font-weight: bold; border: none; border-radius: 10px; cursor: pointer;"
                onmouseover="this.style.background='#d1d5db'"
                onmouseout="this.style.background='#e5e7eb'"
              >
                ← Retour
              </button>
              <button 
                id="email-submit"
                style="flex: 2; padding: 12px 24px; background: linear-gradient(to right, #ec4899, #f97316); color: white; font-weight: bold; border: none; border-radius: 10px; cursor: pointer; opacity: 0.5;"
                disabled
              >
                🚀 Créer mon compte
              </button>
            </div>
            
          </div>
        </div>
      </div>
    `
    
    this.setupEmailAccountCreation()
  }
  
  private setupEmailAccountCreation(): void {
    let email = ''
    let password = ''
    let username = ''
    let avatar = '🎮'
    
    // Avatar selection
    document.querySelectorAll('.email-avatar').forEach(btn => {
      btn.addEventListener('click', () => {
        avatar = btn.getAttribute('data-emoji') || '🎮'
        const display = document.getElementById('email-avatar-display')
        if (display) display.textContent = avatar
        
        document.querySelectorAll('.email-avatar').forEach(b => {
          (b as HTMLElement).style.background = '#f3f4f6'
          ;(b as HTMLElement).style.borderColor = 'transparent'
        })
        ;(btn as HTMLElement).style.background = '#fce7f3'
        ;(btn as HTMLElement).style.borderColor = '#ec4899'
        
        this.validateEmailForm(email, password, username)
      })
    })
    
    // Inputs
    const emailInput = document.getElementById('email-create') as HTMLInputElement
    const passwordInput = document.getElementById('password-create') as HTMLInputElement
    const usernameInput = document.getElementById('username-create') as HTMLInputElement
    
    emailInput?.addEventListener('input', () => {
      email = emailInput.value
      this.validateEmailForm(email, password, username)
    })
    
    passwordInput?.addEventListener('input', () => {
      password = passwordInput.value
      this.validateEmailForm(email, password, username)
    })
    
    usernameInput?.addEventListener('input', () => {
      username = usernameInput.value
      this.validateEmailForm(email, password, username)
    })
    
    // Buttons
    document.getElementById('email-back')?.addEventListener('click', () => {
      this.showAuthScreen()
    })
    
    document.getElementById('email-submit')?.addEventListener('click', () => {
      this.executeEmailAccountCreation(email, password, username, avatar)
    })
  }
  
  private validateEmailForm(email: string, password: string, username: string): void {
    const status = document.getElementById('email-status')
    const btn = document.getElementById('email-submit') as HTMLButtonElement
    if (!status || !btn) return
    
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    const passwordValid = password.length >= 6
    const usernameValid = username.length >= 2 && username.length <= 20
    
    if (!emailValid && email.length > 0) {
      status.textContent = '⚠️ Email invalide'
      status.style.color = '#f59e0b'
    } else if (!passwordValid && password.length > 0) {
      status.textContent = '⚠️ Mot de passe trop court (min. 6 caractères)'
      status.style.color = '#f59e0b'
    } else if (!usernameValid && username.length > 0) {
      status.textContent = '⚠️ Pseudo invalide (2-20 caractères)'
      status.style.color = '#f59e0b'
    } else if (emailValid && passwordValid && usernameValid) {
      status.textContent = '✅ Formulaire valide'
      status.style.color = '#10b981'
    } else {
      status.textContent = ''
    }
    
    if (emailValid && passwordValid && usernameValid) {
      btn.style.opacity = '1'
      btn.disabled = false
    } else {
      btn.style.opacity = '0.5'
      btn.disabled = true
    }
  }
  
  private async executeEmailAccountCreation(email: string, password: string, username: string, avatar: string): Promise<void> {
    try {
      const btn = document.getElementById('email-submit') as HTMLButtonElement
      if (btn) {
        btn.textContent = '⏳ Création...'
        btn.disabled = true
      }
      
      console.log('📧 Création compte email:', { email, username, avatar })
      
      // Créer le compte Firebase avec email/password
      const auth = getFirebaseAuth()
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      // Créer le profil utilisateur
      const db = getFirebaseRealtimeDB()
      await set(ref(db, `users/${user.uid}`), {
        id: user.uid,
        name: username.trim(),
        avatar: avatar,
        email: email,
        isOnline: true,
        lastSeen: Date.now(),
        friendsCount: 0,
        gamesPlayed: 0,
        totalScore: 0,
        createdAt: Date.now(),
        accountType: 'email'
      })
      
      console.log('✅ Compte créé avec succès')
      
      alert(`🎉 Bienvenue ${username} !\n\nTon compte a été créé avec succès. Tu peux te reconnecter avec ${email}`)
      this.render()
      
    } catch (error: any) {
      console.error('❌ Erreur création compte:', error)
      
      let message = 'Erreur inconnue'
      if (error.code === 'auth/email-already-in-use') {
        message = 'Cet email est déjà utilisé'
      } else if (error.code === 'auth/invalid-email') {
        message = 'Email invalide'
      } else if (error.code === 'auth/weak-password') {
        message = 'Mot de passe trop faible'
      } else {
        message = error.message
      }
      
      alert(`❌ Erreur: ${message}`)
      
      const btn = document.getElementById('email-submit') as HTMLButtonElement
      if (btn) {
        btn.textContent = '🚀 Créer mon compte'
        btn.disabled = false
      }
    }
  }
  
  private showEmailLogin(): void {
    this.container.innerHTML = `
      <div style="background-color: #FEF6EC; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px;">
        <div style="max-width: 400px; width: 100%;">
          
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 30px;">
            <img src="${ATLCLogo}" alt="A Tous Les Coups" style="height: 60px; width: auto; margin: 0 auto 15px;">
            <h1 style="font-size: 1.5rem; font-weight: bold; color: #333;">🔑 Connexion</h1>
            <p style="color: #666; font-size: 0.9rem;">Connecte-toi à ton compte</p>
          </div>
          
          <!-- Formulaire -->
          <div style="background: rgba(255,255,255,0.9); border-radius: 20px; padding: 25px; border: 1px solid #ddd;">
            
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-weight: bold; margin-bottom: 8px;">📧 Email</label>
              <input 
                type="email" 
                id="login-email"
                placeholder="ton@email.com"
                style="width: 100%; padding: 12px; border: 2px solid #d1d5db; border-radius: 10px; font-size: 1rem; box-sizing: border-box;"
                onfocus="this.style.borderColor='#ec4899'"
                onblur="this.style.borderColor='#d1d5db'"
              >
            </div>
            
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-weight: bold; margin-bottom: 8px;">🔒 Mot de passe</label>
              <input 
                type="password" 
                id="login-password"
                placeholder="Ton mot de passe"
                style="width: 100%; padding: 12px; border: 2px solid #d1d5db; border-radius: 10px; font-size: 1rem; box-sizing: border-box;"
                onfocus="this.style.borderColor='#ec4899'"
                onblur="this.style.borderColor='#d1d5db'"
              >
            </div>
            
            <div id="login-status" style="margin-bottom: 15px; font-size: 0.875rem;"></div>
            
            <div style="display: flex; gap: 12px;">
              <button 
                id="login-back"
                style="flex: 1; padding: 12px; background: #e5e7eb; color: #374151; font-weight: bold; border: none; border-radius: 10px; cursor: pointer;"
                onmouseover="this.style.background='#d1d5db'"
                onmouseout="this.style.background='#e5e7eb'"
              >
                ← Retour
              </button>
              <button 
                id="login-submit"
                style="flex: 2; padding: 12px 24px; background: linear-gradient(to right, #3b82f6, #8b5cf6); color: white; font-weight: bold; border: none; border-radius: 10px; cursor: pointer; opacity: 0.5;"
                disabled
              >
                🔑 Se connecter
              </button>
            </div>
            
          </div>
        </div>
      </div>
    `
    
    this.setupEmailLogin()
  }
  
  private setupEmailLogin(): void {
    let email = ''
    let password = ''
    
    const emailInput = document.getElementById('login-email') as HTMLInputElement
    const passwordInput = document.getElementById('login-password') as HTMLInputElement
    
    emailInput?.addEventListener('input', () => {
      email = emailInput.value
      this.validateLoginForm(email, password)
    })
    
    passwordInput?.addEventListener('input', () => {
      password = passwordInput.value
      this.validateLoginForm(email, password)
    })
    
    document.getElementById('login-back')?.addEventListener('click', () => {
      this.showAuthScreen()
    })
    
    document.getElementById('login-submit')?.addEventListener('click', () => {
      this.executeEmailLogin(email, password)
    })
  }
  
  private validateLoginForm(email: string, password: string): void {
    const btn = document.getElementById('login-submit') as HTMLButtonElement
    if (!btn) return
    
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    const passwordValid = password.length >= 6
    
    if (emailValid && passwordValid) {
      btn.style.opacity = '1'
      btn.disabled = false
    } else {
      btn.style.opacity = '0.5'
      btn.disabled = true
    }
  }
  
  private async executeEmailLogin(email: string, password: string): Promise<void> {
    try {
      const btn = document.getElementById('login-submit') as HTMLButtonElement
      if (btn) {
        btn.textContent = '⏳ Connexion...'
        btn.disabled = true
      }
      
      console.log('🔑 Connexion avec email:', email)
      
      const auth = getFirebaseAuth()
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      // Récupérer le profil
      const db = getFirebaseRealtimeDB()
      const profileSnapshot = await get(ref(db, `users/${user.uid}`))
      
      if (profileSnapshot.exists()) {
        const profile = profileSnapshot.val()
        console.log('✅ Connecté:', profile.name)
        alert(`👋 Bon retour ${profile.name} !`)
      } else {
        console.log('✅ Connecté')
        alert('👋 Bon retour !')
      }
      
      this.render()
      
    } catch (error: any) {
      console.error('❌ Erreur connexion:', error)
      
      let message = 'Erreur inconnue'
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        message = 'Email ou mot de passe incorrect'
      } else if (error.code === 'auth/invalid-email') {
        message = 'Email invalide'
      } else {
        message = error.message
      }
      
      const status = document.getElementById('login-status')
      if (status) {
        status.textContent = `❌ ${message}`
        status.style.color = '#ef4444'
      }
      
      const btn = document.getElementById('login-submit') as HTMLButtonElement
      if (btn) {
        btn.textContent = '🔑 Se connecter'
        btn.disabled = false
      }
    }
  }
}


