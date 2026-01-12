import { AuthService } from '@core/auth'
import { GameSessionService } from '@core/gameSession'
import { ErrorHandler } from '@core/errorHandler'
import { GameFlowManager } from '@core/gameFlow'
import { GAME_CONFIG, GAME_THEME } from '@/game/gameConfig'
import { 
  GameState, 
  Player, 
  GameSetup,
  ATLCGameState,
  GameTurn,
  DilemmasPyramid,
  PlayerAnswers,
  PlayerPredictions
} from '@/types/gameFlow'
import { OnboardingScreen } from './OnboardingScreen'
import { GameMenuScreen } from './GameMenuScreen'
import { GameSetupScreen } from './GameSetupScreen'
import { GameLobbyScreen } from './GameLobbyScreen'
import { gameLogic } from '@/core/gameLogic'

/**
 * Application principale - Nouveau flux simplifié
 * 
 * Gère le parcours utilisateur complet :
 * 1. Onboarding → 2. Auth → 3. Menu → 4. Setup → 5. Lobby → 6. Game → 7. Leaderboard
 */
export class App {
  private container: HTMLElement
  private authService: AuthService
  private gameSessionService: GameSessionService
  private gameFlowManager: GameFlowManager
  private currentScreen: any = null
  
  // État spécifique A Tous Les Coups
  private currentPyramid: DilemmasPyramid | null = null
  private gameTimer: number | null = null
  private timerStartTime: number = 0

  constructor(container: HTMLElement) {
    this.container = container
    this.authService = new AuthService()
    this.gameSessionService = new GameSessionService()
    this.gameFlowManager = new GameFlowManager(this.authService, this.gameSessionService)
    
    this.init()
  }

  private async init(): Promise<void> {
    try {
      // S'abonner aux changements d'état du flux de jeu
      this.gameFlowManager.subscribe((gameState: GameState) => {
        this.handleStateChange(gameState)
      })

      // Vérifier si l'utilisateur rejoint une partie via URL
      const urlParams = new URLSearchParams(window.location.search)
      const gameCode = urlParams.get('join')
      
      if (gameCode) {
        // TODO: Gérer la jointure directe
        console.log('Rejoindre la partie:', gameCode)
      }

      // Démarrer le flux
      await this.gameFlowManager.dispatch({ type: 'START_ONBOARDING' })

    } catch (error) {
      ErrorHandler.handleError(error as Error, 'Erreur d\'initialisation de l\'application')
    }
  }

  /**
   * Gérer les changements d'état du flux de jeu
   */
  private handleStateChange(gameState: GameState): void {
    console.log('🎮 Changement d\'état:', gameState.currentStep, gameState)

    // Nettoyer l'écran précédent
    if (this.currentScreen && typeof this.currentScreen.destroy === 'function') {
      this.currentScreen.destroy()
    }

    // Afficher le nouvel écran
    switch (gameState.currentStep) {
      case 'onboarding':
        this.showOnboarding()
        break
        
      case 'auth':
        this.showAuth()
        break
        
      case 'menu':
        this.showGameMenu(gameState)
        break
        
      case 'setup':
        this.showGameSetup(gameState)
        break
        
      case 'lobby':
        this.showGameLobby(gameState)
        break
        
      case 'game':
        this.showGame(gameState)
        break
        
      case 'predictions':
        this.showPredictions(gameState)
        break
        
      case 'results':
        this.showTurnResults(gameState)
        break
        
      case 'round-end':
        this.showRoundEnd(gameState)
        break
        
      case 'game-end':
        this.showGameEnd(gameState)
        break
        
      case 'leaderboard':
        this.showLeaderboard(gameState)
        break
        
      default:
        console.warn('État non géré:', gameState.currentStep)
    }
  }

  /**
   * 1. Écran d'onboarding avec vidéo d'initialisation
   */
  private showOnboarding(): void {
    this.currentScreen = new OnboardingScreen(
      this.container,
      () => {
        this.gameFlowManager.goToNextStep()
      }
    )
  }

  /**
   * 2. Écran d'authentification/connexion
   */
  private showAuth(): void {
    this.container.innerHTML = `
      <div class="auth-screen min-h-screen bg-gradient-to-br from-secondary-400 via-primary-400 to-accent-400 flex items-center justify-center relative overflow-hidden">
        <!-- Éléments décoratifs -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute top-16 left-8 w-20 h-20 bg-white/10 rounded-full"></div>
          <div class="absolute bottom-20 right-12 w-16 h-16 bg-white/5 rounded-full"></div>
          <div class="absolute top-1/2 left-4 w-12 h-12 bg-white/10 rounded-full"></div>
        </div>

        <div class="relative z-10 w-full max-w-sm mx-4">
          <div class="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8">
            <div class="text-center mb-8">
              <div class="text-6xl mb-4 animate-bounce-slow">👋</div>
              <h1 class="text-2xl font-black text-gray-800 mb-2">Salut !</h1>
              <p class="text-gray-600 font-medium">Quel est ton nom ?</p>
            </div>
            
            <form id="auth-form" class="space-y-6">
              <div>
                <input 
                  type="text" 
                  id="player-name" 
                  class="w-full text-center text-xl font-bold py-4 rounded-2xl border-3 border-gray-200 focus:border-primary-400 focus:outline-none transition-colors placeholder-gray-400" 
                  placeholder="Ton nom"
                  required
                  maxlength="20"
                  autocomplete="off"
                >
              </div>
              
              <button type="submit" class="w-full bg-gradient-to-r from-fun-pink via-fun-purple to-fun-blue text-white font-black text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                🚀 C'est parti !
              </button>
            </form>

            <!-- Informations sur la confidentialité -->
            <div class="mt-6 text-center">
              <div class="flex items-center justify-center space-x-4 text-xs text-gray-500 font-medium">
                <span class="flex items-center">
                  <span class="w-2 h-2 bg-success-400 rounded-full mr-1"></span>
                  Sécurisé
                </span>
                <span class="flex items-center">
                  <span class="w-2 h-2 bg-primary-400 rounded-full mr-1"></span>
                  Anonyme
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `

    this.setupAuthListeners()
  }

  private setupAuthListeners(): void {
    const form = document.getElementById('auth-form')
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault()
        
        const nameInput = document.getElementById('player-name') as HTMLInputElement
        const playerName = nameInput.value.trim()
        
        if (playerName) {
          try {
            // Authentification anonyme
            const user = await this.authService.signInAnonymously(playerName)
            
            // Créer le joueur
            const player: Player = {
              id: user.uid,
              name: playerName,
              isHost: false,
              isReady: false,
              isConnected: true,
              totalScore: 0,
              roundScores: []
            }

            // Passer à l'étape suivante
            await this.gameFlowManager.dispatch({ 
              type: 'COMPLETE_AUTH', 
              player 
            })

          } catch (error) {
            ErrorHandler.handleError(error as Error, 'Erreur de connexion')
          }
        }
      })
    }
  }

  /**
   * 3. Menu principal - Lancer ou Rejoindre une partie
   */
  private showGameMenu(gameState: GameState): void {
    const currentPlayer = Object.values(gameState.players)[0]
    
    this.currentScreen = new GameMenuScreen(
      this.container,
      currentPlayer,
      () => {
        // Créer une partie
        const defaultSetup: GameSetup = {
          maxPlayers: GAME_CONFIG.maxPlayers,
          gameMode: 'online',
          customSettings: {}
        }
        
        this.gameFlowManager.dispatch({ 
          type: 'CREATE_GAME', 
          setup: defaultSetup 
        })
      },
      (gameCode: string) => {
        // Rejoindre une partie
        this.gameFlowManager.dispatch({ 
          type: 'JOIN_GAME', 
          gameId: gameCode, 
          player: currentPlayer 
        })
      }
    )
  }

  /**
   * 4. Configuration de la partie
   */
  private showGameSetup(gameState: GameState): void {
    const currentPlayer = Object.values(gameState.players)[0]
    
    this.currentScreen = new GameSetupScreen(
      this.container,
      currentPlayer,
      gameState.setup,
      (setup: GameSetup) => {
        // Démarrer le lobby avec la configuration
        this.gameFlowManager.dispatch({ type: 'START_ROUND' })
      }
    )
  }

  /**
   * 5. Lobby avec QR code et gestion des joueurs
   */
  private showGameLobby(gameState: GameState): void {
    this.currentScreen = new GameLobbyScreen(
      this.container,
      gameState,
      () => {
        // Démarrer la partie
        this.gameFlowManager.dispatch({ type: 'START_ROUND' })
      },
      (playerId: string, isReady: boolean) => {
        // Mettre à jour le statut "prêt" d'un joueur
        // TODO: Implémenter la mise à jour du statut
        console.log('Mise à jour statut prêt:', playerId, isReady)
      }
    )
  }

  /**
   * 6. Phase de jeu
   */
  private showGame(gameState: GameState): void {
    const atlcState = gameState as ATLCGameState
    const currentTurn = atlcState.currentTurn
    
    if (!currentTurn || !this.currentPyramid) {
      console.error('Aucun tour ou pyramide actuel')
      return
    }
    
    const currentPlayer = gameState.players[currentTurn.activePlayerId]
    const isCurrentPlayer = currentPlayer?.id === this.authService.getCurrentUser()?.uid
    
    this.container.innerHTML = `
      <div class="game-screen min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
        <div class="container mx-auto px-4 py-6">
          
          <!-- En-tête avec timer -->
          <div class="text-center mb-6">
            <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 max-w-2xl mx-auto">
              <h1 class="text-2xl font-bold text-gray-900 mb-2">
                ${GAME_THEME.gameIcon} ${GAME_CONFIG.name}
              </h1>
              <div class="flex items-center justify-center space-x-4 text-sm text-gray-600">
                <span>Tour ${currentTurn.turnNumber}/${Object.keys(gameState.players).length}</span>
                <span>•</span>
                <span>${this.currentPyramid.theme}</span>
              </div>
              
              <!-- Timer -->
              <div class="mt-4">
                <div id="timer-display" class="text-4xl font-bold text-primary-600 mb-2">
                  ${Math.ceil(currentTurn.timeRemaining || atlcState.timerDuration || 30)}
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div id="timer-progress" class="bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 h-2 rounded-full transition-all duration-1000" 
                       style="width: ${((currentTurn.timeRemaining || atlcState.timerDuration || 30) / (atlcState.timerDuration || 30)) * 100}%"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Joueur actuel -->
          <div class="text-center mb-6">
            <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 max-w-md mx-auto">
              <div class="text-3xl mb-2">${currentPlayer?.avatar || '👤'}</div>
              <div class="font-bold text-lg text-gray-900">${currentPlayer?.name}</div>
              <div class="text-sm text-gray-600">
                ${isCurrentPlayer ? '🎯 C\'est votre tour !' : '🔮 Prédisez ses choix'}
              </div>
            </div>
          </div>

          ${isCurrentPlayer ? this.renderPlayerInterface(currentTurn, currentPlayer?.name) : this.renderPredictionInterface(currentTurn, gameState)}

        </div>
      </div>
    `

    if (isCurrentPlayer) {
      this.setupPlayerEventListeners(currentTurn)
      // Durée par défaut de 30 secondes si non définie
      const timerDuration = atlcState.timerDuration || 30
      this.startGameTimer(currentTurn, timerDuration)
    } else {
      this.setupPredictionEventListeners(currentTurn)
    }
  }

  /**
   * 7. Fin de manche
   */
  private showRoundEnd(gameState: GameState): void {
    const lastRound = gameState.allRounds[gameState.allRounds.length - 1]
    const winner = lastRound?.winner ? gameState.players[lastRound.winner] : null

    this.container.innerHTML = `
      <div class="round-end-screen min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center">
        <div class="max-w-2xl mx-auto px-4 text-center">
          
          <!-- Résultats de la manche -->
          <div class="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div class="text-6xl mb-4">🎯</div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">
              Fin de la manche ${lastRound?.roundNumber}
            </h1>
            
            ${winner ? `
              <div class="bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl p-6 mb-6">
                <div class="text-4xl mb-2">🏆</div>
                <h2 class="text-2xl font-bold mb-1">Gagnant de la manche</h2>
                <p class="text-xl">${winner.name}</p>
                <p class="text-yellow-100">
                  ${lastRound?.scores[winner.id]} points
                </p>
              </div>
            ` : ''}

            <!-- Scores de la manche -->
            <div class="space-y-3 mb-6">
              ${Object.values(gameState.players)
                .sort((a, b) => (lastRound?.scores[b.id] || 0) - (lastRound?.scores[a.id] || 0))
                .map((player, index) => `
                  <div class="flex items-center justify-between p-4 ${index === 0 ? 'bg-yellow-50 border-2 border-yellow-300' : 'bg-gray-50'} rounded-lg">
                    <div class="flex items-center">
                      <span class="text-2xl mr-3">
                        ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '👤'}
                      </span>
                      <span class="font-medium">${player.name}</span>
                    </div>
                    <div class="text-right">
                      <div class="text-lg font-bold text-blue-600">
                        ${lastRound?.scores[player.id] || 0} pts
                      </div>
                      <div class="text-sm text-gray-500">
                        Total: ${player.totalScore} pts
                      </div>
                    </div>
                  </div>
                `).join('')}
            </div>

            <!-- Actions -->
            <div class="space-y-3">
              ${gameState.isGameComplete ? `
                <button 
                  id="view-final-results-btn" 
                  class="btn-primary w-full text-xl py-4 rounded-xl"
                >
                  🏆 Voir les résultats finaux
                </button>
              ` : `
                <button 
                  id="next-round-btn" 
                  class="btn-primary w-full text-xl py-4 rounded-xl"
                >
                  ➡️ Manche suivante
                </button>
              `}
              
              <button 
                id="quit-game-btn" 
                class="btn-secondary w-full py-3 rounded-xl"
              >
                🚪 Quitter la partie
              </button>
            </div>
          </div>
        </div>
      </div>
    `

    // Event listeners
    const nextRoundBtn = document.getElementById('next-round-btn')
    if (nextRoundBtn) {
      nextRoundBtn.addEventListener('click', () => {
        this.gameFlowManager.dispatch({ type: 'START_ROUND' })
      })
    }

    const finalResultsBtn = document.getElementById('view-final-results-btn')
    if (finalResultsBtn) {
      finalResultsBtn.addEventListener('click', () => {
        this.gameFlowManager.dispatch({ type: 'END_GAME' })
      })
    }

    const quitBtn = document.getElementById('quit-game-btn')
    if (quitBtn) {
      quitBtn.addEventListener('click', () => {
        if (confirm('Êtes-vous sûr de vouloir quitter la partie ?')) {
          // TODO: Implémenter la sortie de partie
          window.location.reload()
        }
      })
    }
  }

  /**
   * 8. Fin de partie
   */
  private showGameEnd(gameState: GameState): void {
    // Auto-transition vers le leaderboard
    setTimeout(() => {
      this.gameFlowManager.dispatch({ type: 'END_GAME' })
    }, 1000)

    this.container.innerHTML = `
      <div class="game-end-screen min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div class="text-center">
          <div class="text-8xl mb-6 animate-bounce">🎉</div>
          <h1 class="text-4xl font-bold text-gray-900 mb-4">
            Partie terminée !
          </h1>
          <p class="text-gray-600 text-xl">
            Calcul des résultats finaux...
          </p>
          <div class="mt-8 animate-spin text-4xl">⚡</div>
        </div>
      </div>
    `
  }

  /**
   * 9. Leaderboard final avec invitation à rejouer
   */
  private showLeaderboard(gameState: GameState): void {
    const finalLeaderboard = gameState.finalLeaderboard || []
    const winner = finalLeaderboard[0]

    this.container.innerHTML = `
      <div class="leaderboard-screen min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
        <div class="container mx-auto px-4 py-8">
          
          <!-- Célébration du gagnant -->
          <div class="text-center mb-12">
            <div class="text-8xl mb-6 animate-bounce">🏆</div>
            <h1 class="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
              Partie terminée !
            </h1>
            
            ${winner ? `
              <div class="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white rounded-2xl p-8 max-w-2xl mx-auto mb-8">
                <div class="text-6xl mb-4">👑</div>
                <h2 class="text-3xl font-bold mb-2">Champion</h2>
                <p class="text-2xl font-semibold">${winner.name}</p>
                <p class="text-yellow-100 text-lg mt-2">
                  ${winner.totalScore} points au total
                </p>
              </div>
            ` : ''}
          </div>

          <!-- Classement final -->
          <div class="max-w-4xl mx-auto">
            <div class="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <h2 class="text-2xl font-bold text-gray-900 mb-6 text-center">
                📊 Classement final
              </h2>
              
              <div class="space-y-4">
                ${finalLeaderboard.map((player, index) => `
                  <div class="flex items-center justify-between p-6 ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300' :
                    index === 1 ? 'bg-gray-50 border-2 border-gray-300' :
                    index === 2 ? 'bg-orange-50 border-2 border-orange-300' :
                    'bg-gray-50'
                  } rounded-xl">
                    
                    <div class="flex items-center">
                      <div class="text-4xl mr-4">
                        ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                      </div>
                      <div>
                        <h3 class="text-xl font-bold text-gray-900">${player.name}</h3>
                        <p class="text-gray-600">
                          ${player.roundScores.length} manches jouées
                        </p>
                      </div>
                    </div>
                    
                    <div class="text-right">
                      <div class="text-2xl font-bold ${
                        index === 0 ? 'text-yellow-600' : 
                        index === 1 ? 'text-gray-600' : 
                        index === 2 ? 'text-orange-600' : 'text-blue-600'
                      }">
                        ${player.totalScore} pts
                      </div>
                      <div class="text-sm text-gray-500">
                        Moyenne: ${Math.round(player.totalScore / (player.roundScores.length || 1))} pts/manche
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Statistiques de la partie -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div class="bg-white rounded-xl shadow-lg p-6 text-center">
                <div class="text-3xl mb-2">🎯</div>
                <h3 class="font-semibold text-gray-900">Manches jouées</h3>
                <p class="text-2xl font-bold text-blue-600">${gameState.allRounds.length}</p>
              </div>
              
              <div class="bg-white rounded-xl shadow-lg p-6 text-center">
                <div class="text-3xl mb-2">👥</div>
                <h3 class="font-semibold text-gray-900">Joueurs</h3>
                <p class="text-2xl font-bold text-green-600">${finalLeaderboard.length}</p>
              </div>
              
              <div class="bg-white rounded-xl shadow-lg p-6 text-center">
                <div class="text-3xl mb-2">⏱️</div>
                <h3 class="font-semibold text-gray-900">Durée estimée</h3>
                <p class="text-2xl font-bold text-purple-600">
                  ${Math.round(gameState.allRounds.length * (GAME_CONFIG.estimatedDuration / (GAME_CONFIG.maxRounds || 1)))}min
                </p>
              </div>
            </div>

            <!-- Actions finales -->
            <div class="bg-white rounded-2xl shadow-xl p-8 text-center">
              <h3 class="text-xl font-semibold text-gray-900 mb-6">
                🎮 Que voulez-vous faire maintenant ?
              </h3>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  id="play-again-btn" 
                  class="btn-primary text-lg py-4 rounded-xl"
                >
                  🔄 Rejouer une partie
                </button>
                
                <button 
                  id="new-game-btn" 
                  class="btn-secondary text-lg py-4 rounded-xl"
                >
                  🆕 Nouveau jeu
                </button>
              </div>
              
              <div class="mt-6 pt-6 border-t border-gray-200">
                <button 
                  id="share-results-btn" 
                  class="btn-secondary px-6 py-3 rounded-lg mr-4"
                >
                  📤 Partager les résultats
                </button>
                
                <button 
                  id="home-btn" 
                  class="btn-secondary px-6 py-3 rounded-lg"
                >
                  🏠 Retour à l'accueil
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `

    this.setupLeaderboardListeners()
  }

  private setupLeaderboardListeners(): void {
    // Rejouer avec les mêmes paramètres
    const playAgainBtn = document.getElementById('play-again-btn')
    if (playAgainBtn) {
      playAgainBtn.addEventListener('click', () => {
        this.gameFlowManager.dispatch({ type: 'RESTART_GAME' })
      })
    }

    // Nouveau jeu (retour au menu)
    const newGameBtn = document.getElementById('new-game-btn')
    if (newGameBtn) {
      newGameBtn.addEventListener('click', () => {
        window.location.reload()
      })
    }

    // Partager les résultats
    const shareBtn = document.getElementById('share-results-btn')
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        this.shareResults()
      })
    }

    // Retour à l'accueil
    const homeBtn = document.getElementById('home-btn')
    if (homeBtn) {
      homeBtn.addEventListener('click', () => {
        window.location.href = '/'
      })
    }
  }

  private async shareResults(): void {
    const gameState = this.gameFlowManager.getState()
    const winner = gameState.finalLeaderboard?.[0]
    
    const shareText = `🏆 Partie de ${GAME_CONFIG.name} terminée !\n\n` +
      `👑 Gagnant: ${winner?.name || 'Inconnu'} (${winner?.totalScore || 0} pts)\n` +
      `🎯 ${gameState.allRounds.length} manches jouées\n` +
      `👥 ${Object.keys(gameState.players).length} joueurs\n\n` +
      `Rejoignez-nous pour la prochaine partie ! 🎮`

    try {
      if (navigator.share) {
        await navigator.share({
          title: `Résultats ${GAME_CONFIG.name}`,
          text: shareText,
          url: window.location.origin
        })
      } else {
        await navigator.clipboard.writeText(shareText)
        this.showToast('Résultats copiés dans le presse-papier !')
      }
    } catch (error) {
      console.error('Erreur lors du partage:', error)
    }
  }

  private showToast(message: string): void {
    const toast = document.createElement('div')
    toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300'
    toast.textContent = message
    
    document.body.appendChild(toast)
    
    setTimeout(() => toast.classList.remove('translate-x-full'), 100)
    setTimeout(() => {
      toast.classList.add('translate-x-full')
      setTimeout(() => document.body.removeChild(toast), 300)
    }, 3000)
  }

  /**
   * Nettoyer les ressources
   */
  destroy(): void {
    if (this.currentScreen && typeof this.currentScreen.destroy === 'function') {
      this.currentScreen.destroy()
    }
  }

  // ========== MÉTHODES SPÉCIFIQUES A TOUS LES COUPS ==========

  /**
   * Interface pour le joueur actif qui répond aux dilemmes
   */
  private renderPlayerInterface(currentTurn: GameTurn, playerName?: string): string {
    if (!this.currentPyramid) return ''
    
    const nextQuestion = gameLogic.getNextQuestion(
      this.currentPyramid, 
      currentTurn.currentLevel, 
      currentTurn.playerAnswers || {},
      playerName
    )
    
    if (!nextQuestion) return '<div class="text-center">Erreur: Question introuvable</div>'
    
    const question = nextQuestion.question
    const levelColor = GAME_THEME.pyramidColors[`level${currentTurn.currentLevel}` as keyof typeof GAME_THEME.pyramidColors]
    
    return `
      <!-- Question actuelle -->
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-2xl mx-auto mb-6">
        <div class="text-center mb-6">
          <div class="inline-block px-4 py-2 rounded-full text-white font-bold mb-4" style="background-color: ${levelColor}">
            Niveau ${currentTurn.currentLevel}/3
          </div>
          <h2 class="text-xl font-bold text-gray-900 mb-4">
            ${question.text}
          </h2>
        </div>
        
        <!-- Options de réponse -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            class="answer-btn bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-6 px-8 rounded-xl transition-all duration-200 transform hover:scale-105"
            data-answer="A"
          >
            <div class="text-4xl mb-2">${question.optionA.emoji}</div>
            <div class="text-lg">${question.optionA.text}</div>
          </button>
          
          <button 
            class="answer-btn bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-bold py-6 px-8 rounded-xl transition-all duration-200 transform hover:scale-105"
            data-answer="B"
          >
            <div class="text-4xl mb-2">${question.optionB.emoji}</div>
            <div class="text-lg">${question.optionB.text}</div>
          </button>
        </div>
      </div>
      
      <!-- Progression dans la pyramide -->
      <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 max-w-md mx-auto">
        <div class="text-center text-sm text-gray-600 mb-2">Progression</div>
        <div class="flex justify-center space-x-2">
          ${[1, 2, 3].map(level => `
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              level < currentTurn.currentLevel ? 'bg-green-500 text-white' :
              level === currentTurn.currentLevel ? 'bg-blue-500 text-white' :
              'bg-gray-200 text-gray-400'
            }">
              ${level}
            </div>
          `).join('')}
        </div>
      </div>
    `
  }

  /**
   * Interface pour les autres joueurs qui prédisent
   */
  private renderPredictionInterface(currentTurn: GameTurn, gameState: GameState): string {
    if (!this.currentPyramid) return ''
    
    const currentUserId = this.authService.getCurrentUser()?.uid
    const hasSubmitted = currentUserId && currentTurn.predictions[currentUserId]
    
    if (hasSubmitted) {
      return this.renderWaitingInterface(currentTurn, gameState)
    }
    
    return `
      <!-- Interface de prédiction -->
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-2xl mx-auto mb-6">
        <div class="text-center mb-6">
          <div class="text-4xl mb-4">🔮</div>
          <h2 class="text-xl font-bold text-gray-900 mb-2">
            Prédisez les choix de ${gameState.players[currentTurn.activePlayerId]?.name}
          </h2>
          <p class="text-gray-600">
            Thème: ${this.currentPyramid.theme} • Gagnez des points en devinant juste !
          </p>
        </div>
        
        <!-- Prédictions pour chaque niveau -->
        <div class="space-y-6" id="predictions-container">
          <!-- Sera mis à jour dynamiquement selon les prédictions -->
          <div class="prediction-level" data-level="1">
            <div class="mb-4">
              <div class="text-sm font-medium text-gray-600 mb-2">Question 1</div>
              <div class="text-base font-semibold text-gray-900 mb-3">${this.currentPyramid!.questions.level1.text.replace('{PLAYER_NAME}', gameState.players[currentTurn.activePlayerId]?.name || 'Le joueur')}</div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <button class="prediction-btn bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium py-3 px-4 rounded-lg transition-colors" 
                      data-level="1" data-prediction="A">
                ${this.currentPyramid!.questions.level1.optionA.emoji} ${this.currentPyramid!.questions.level1.optionA.text}
              </button>
              <button class="prediction-btn bg-purple-100 hover:bg-purple-200 text-purple-800 font-medium py-3 px-4 rounded-lg transition-colors" 
                      data-level="1" data-prediction="B">
                ${this.currentPyramid!.questions.level1.optionB.emoji} ${this.currentPyramid!.questions.level1.optionB.text}
              </button>
            </div>
          </div>
          
          <div class="prediction-level" data-level="2">
            <div class="mb-4">
              <div class="text-sm font-medium text-gray-600 mb-2">Question 2</div>
              <div class="text-base italic text-gray-500 mb-3">Choisissez d'abord votre prédiction niveau 1</div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <button disabled class="bg-gray-200 text-gray-400 font-medium py-3 px-4 rounded-lg">A</button>
              <button disabled class="bg-gray-200 text-gray-400 font-medium py-3 px-4 rounded-lg">B</button>
            </div>
          </div>
          
          <div class="prediction-level" data-level="3">
            <div class="mb-4">
              <div class="text-sm font-medium text-gray-600 mb-2">Question 3</div>
              <div class="text-base italic text-gray-500 mb-3">Choisissez vos prédictions niveaux 1 et 2</div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <button disabled class="bg-gray-200 text-gray-400 font-medium py-3 px-4 rounded-lg">A</button>
              <button disabled class="bg-gray-200 text-gray-400 font-medium py-3 px-4 rounded-lg">B</button>
            </div>
          </div>
        </div>
        </div>
        
        <div class="mt-8 text-center">
          <button id="submit-predictions-btn" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
            ✅ Valider mes prédictions
          </button>
        </div>
      </div>
    `
  }

  /**
   * Interface d'attente après avoir soumis les prédictions
   */
  private renderWaitingInterface(currentTurn: GameTurn, gameState: GameState): string {
    const totalPlayers = Object.keys(gameState.players).length - 1 // Exclure le joueur actif
    const submittedCount = Object.keys(currentTurn.predictions).length
    
    return `
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-2xl mx-auto text-center">
        <div class="text-6xl mb-4">⏳</div>
        <h2 class="text-xl font-bold text-gray-900 mb-4">
          Prédictions envoyées !
        </h2>
        <p class="text-gray-600 mb-6">
          En attente des autres joueurs...
        </p>
        
        <!-- Progression -->
        <div class="mb-6">
          <div class="flex justify-center items-center space-x-2 mb-2">
            <span class="text-2xl font-bold text-green-600">${submittedCount}</span>
            <span class="text-gray-400">/</span>
            <span class="text-2xl font-bold text-gray-600">${totalPlayers}</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-3">
            <div class="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-500" 
                 style="width: ${(submittedCount / totalPlayers) * 100}%"></div>
          </div>
        </div>
        
        <div class="text-sm text-gray-500">
          ${totalPlayers - submittedCount} joueur(s) restant(s)
        </div>
      </div>
    `
  }

  /**
   * Écran de prédictions (étape séparée)
   */
  private showPredictions(gameState: GameState): void {
    // Cette méthode sera appelée quand tous les joueurs doivent prédire
    this.showGame(gameState)
  }

  /**
   * Écran des résultats du tour
   */
  private showTurnResults(gameState: GameState): void {
    const atlcState = gameState as ATLCGameState
    const currentTurn = atlcState.currentTurn
    
    if (!currentTurn?.results) {
      console.error('Aucun résultat de tour disponible')
      return
    }
    
    const results = currentTurn.results
    const activePlayer = gameState.players[results.activePlayerId]
    
    this.container.innerHTML = `
      <div class="results-screen min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50">
        <div class="container mx-auto px-4 py-8">
          
          <!-- En-tête des résultats -->
          <div class="text-center mb-8">
            <div class="text-6xl mb-4">📊</div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">
              Résultats du tour
            </h1>
            <p class="text-gray-600">
              Tour de ${activePlayer?.name} • ${this.currentPyramid?.theme}
            </p>
          </div>

          <!-- Réponses du joueur actif -->
          <div class="bg-white rounded-2xl shadow-xl p-6 max-w-2xl mx-auto mb-8">
            <h2 class="text-xl font-bold text-gray-900 mb-4 text-center">
              🎯 Réponses de ${activePlayer?.name}
            </h2>
            <div class="grid grid-cols-3 gap-4">
              ${[1, 2, 3].map(level => `
                <div class="text-center p-3 bg-gray-50 rounded-lg">
                  <div class="font-semibold text-sm text-gray-600 mb-1">Niveau ${level}</div>
                  <div class="text-2xl font-bold text-blue-600">
                    ${results.playerAnswers[`level${level}` as keyof PlayerAnswers]}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Scores des prédictions -->
          <div class="bg-white rounded-2xl shadow-xl p-6 max-w-4xl mx-auto mb-8">
            <h2 class="text-xl font-bold text-gray-900 mb-6 text-center">
              🏆 Scores des prédictions
            </h2>
            <div class="space-y-4">
              ${Object.entries(results.scores)
                .sort(([,a], [,b]) => b.totalPoints - a.totalPoints)
                .map(([playerId, scoreData], index) => {
                  const player = gameState.players[playerId]
                  return `
                    <div class="flex items-center justify-between p-4 ${index === 0 ? 'bg-yellow-100 border-2 border-yellow-300' : 'bg-gray-50'} rounded-lg">
                      <div class="flex items-center space-x-3">
                        ${index === 0 ? '<div class="text-2xl">🥇</div>' : `<div class="text-lg font-bold text-gray-400">${index + 1}</div>`}
                        <div>
                          <div class="font-bold text-gray-900">${player?.name}</div>
                          <div class="text-sm text-gray-600">
                            ${scoreData.correctPredictions}/3 bonnes prédictions
                            ${scoreData.bonusPoints > 0 ? ' + Bonus parfait !' : ''}
                          </div>
                        </div>
                      </div>
                      <div class="text-2xl font-bold text-blue-600">
                        +${scoreData.totalPoints} pts
                      </div>
                    </div>
                  `
                }).join('')}
            </div>
          </div>

          <!-- Bouton continuer -->
          <div class="text-center">
            <button id="continue-btn" class="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105">
              ➡️ Joueur suivant
            </button>
          </div>

        </div>
      </div>
    `

    // Event listener pour continuer
    const continueBtn = document.getElementById('continue-btn')
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        // Passer au joueur suivant ou terminer la partie
        if (gameLogic.isGameComplete(atlcState)) {
          this.gameFlowManager.dispatch({ type: 'END_GAME' })
        } else {
          this.gameFlowManager.dispatch({ type: 'START_ROUND' })
        }
      })
    }
  }

  /**
   * Démarrer le timer du jeu
   */
  private startGameTimer(currentTurn: GameTurn, duration: number): void {
    this.timerStartTime = Date.now()
    
    if (this.gameTimer) {
      clearInterval(this.gameTimer)
    }
    
    this.gameTimer = window.setInterval(() => {
      const elapsed = (Date.now() - this.timerStartTime) / 1000
      const remaining = Math.max(0, duration - elapsed)
      
      // Mettre à jour l'affichage
      const timerDisplay = document.getElementById('timer-display')
      const timerProgress = document.getElementById('timer-progress')
      
      if (timerDisplay) {
        timerDisplay.textContent = Math.ceil(remaining).toString()
      }
      
      if (timerProgress) {
        const percentage = (remaining / duration) * 100
        timerProgress.style.width = `${percentage}%`
      }
      
      // Timer terminé
      if (remaining <= 0) {
        this.handleTimerExpired(currentTurn)
      }
    }, 100)
  }

  /**
   * Gérer l'expiration du timer
   */
  private handleTimerExpired(currentTurn: GameTurn): void {
    if (this.gameTimer) {
      clearInterval(this.gameTimer)
      this.gameTimer = null
    }
    
    // Soumettre automatiquement des réponses aléatoires si le joueur n'a pas terminé
    if (currentTurn.currentLevel <= 3) {
      const randomAnswers: PlayerAnswers = {
        level1: Math.random() > 0.5 ? 'A' : 'B',
        level2: Math.random() > 0.5 ? 'A' : 'B',
        level3: Math.random() > 0.5 ? 'A' : 'B',
        timeRemaining: 0
      }
      
      // TODO: Envoyer les réponses automatiques
      console.log('Timer expiré, réponses automatiques:', randomAnswers)
    }
  }

  /**
   * Configuration des événements pour le joueur actif
   */
  private setupPlayerEventListeners(currentTurn: GameTurn): void {
    const answerButtons = document.querySelectorAll('.answer-btn')
    
    answerButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        const answer = (e.currentTarget as HTMLElement).dataset.answer as 'A' | 'B'
        if (answer) {
          this.handlePlayerAnswer(currentTurn, answer)
        }
      })
    })
  }

  /**
   * Configuration des événements pour les prédictions
   */
  private setupPredictionEventListeners(currentTurn: GameTurn): void {
    if (!this.currentPyramid) return
    
    const submitButton = document.getElementById('submit-predictions-btn')
    const predictions: Record<string, 'A' | 'B'> = {}

    // Fonction pour mettre à jour les questions suivantes
    const updateNextLevels = () => {
      // Niveau 2
      if (predictions.level1) {
        const level2Key = predictions.level1 === 'A' ? 'q1a' : 'q1b'
        const level2Question = this.currentPyramid!.questions.level2[level2Key]
        const level2Container = document.querySelector('[data-level="2"]')
        
        if (level2Container && level2Question) {
          const gameState = this.gameFlowManager.getState()
          const playerName = gameState.players[currentTurn.activePlayerId]?.name || 'Le joueur'
          const personalizedText = level2Question.text.replace('{PLAYER_NAME}', playerName)
          
          level2Container.innerHTML = `
            <div class="mb-4">
              <div class="text-sm font-medium text-gray-600 mb-2">Question 2 - Chemin ${predictions.level1}</div>
              <div class="text-base font-semibold text-gray-900 mb-3">${personalizedText}</div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <button class="prediction-btn bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium py-3 px-4 rounded-lg transition-colors" 
                      data-level="2" data-prediction="A">
                ${level2Question.optionA.emoji} ${level2Question.optionA.text}
              </button>
              <button class="prediction-btn bg-purple-100 hover:bg-purple-200 text-purple-800 font-medium py-3 px-4 rounded-lg transition-colors" 
                      data-level="2" data-prediction="B">
                ${level2Question.optionB.emoji} ${level2Question.optionB.text}
              </button>
            </div>
          `
          
          // Réattacher les événements niveau 2
          this.attachLevelEventListeners(2, predictions, updateNextLevels, submitButton)
        }
      }
      
      // Niveau 3
      if (predictions.level1 && predictions.level2) {
        let level3Key: string
        let path: string
        
        if (predictions.level1 === 'A' && predictions.level2 === 'A') {
          level3Key = 'q1aa'
          path = 'A→A'
        } else if (predictions.level1 === 'A' && predictions.level2 === 'B') {
          level3Key = 'q1ab_q1ba'
          path = 'A→B (partagée)'
        } else if (predictions.level1 === 'B' && predictions.level2 === 'A') {
          level3Key = 'q1ab_q1ba'
          path = 'B→A (partagée)'
        } else {
          level3Key = 'q1bb'
          path = 'B→B'
        }
        
        const level3Question = this.currentPyramid!.questions.level3[level3Key as keyof typeof this.currentPyramid!.questions.level3]
        const level3Container = document.querySelector('[data-level="3"]')
        
        if (level3Container && level3Question) {
          const gameState = this.gameFlowManager.getState()
          const playerName = gameState.players[currentTurn.activePlayerId]?.name || 'Le joueur'
          const personalizedText = level3Question.text.replace('{PLAYER_NAME}', playerName)
          
          const isShared = level3Key === 'q1ab_q1ba'
          
          level3Container.innerHTML = `
            <div class="mb-4 ${isShared ? 'p-3 bg-yellow-100 rounded-lg border-2 border-yellow-300' : ''}">
              <div class="text-sm font-medium text-gray-600 mb-2">
                Question 3 - Chemin ${path} ${isShared ? '⚡ Partagée' : ''}
              </div>
              <div class="text-base font-semibold text-gray-900 mb-3">${personalizedText}</div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <button class="prediction-btn bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium py-3 px-4 rounded-lg transition-colors" 
                      data-level="3" data-prediction="A">
                ${level3Question.optionA.emoji} ${level3Question.optionA.text}
              </button>
              <button class="prediction-btn bg-purple-100 hover:bg-purple-200 text-purple-800 font-medium py-3 px-4 rounded-lg transition-colors" 
                      data-level="3" data-prediction="B">
                ${level3Question.optionB.emoji} ${level3Question.optionB.text}
              </button>
            </div>
          `
          
          // Réattacher les événements niveau 3
          this.attachLevelEventListeners(3, predictions, updateNextLevels, submitButton)
        }
      }
    }

    // Attacher les événements pour le niveau 1
    this.attachLevelEventListeners(1, predictions, updateNextLevels, submitButton)

    // Gestionnaire de soumission
    if (submitButton) {
      submitButton.addEventListener('click', () => {
        this.handleSubmitPredictions(currentTurn, predictions)
      })
    }
  }

  private attachLevelEventListeners(level: number, predictions: Record<string, 'A' | 'B'>, updateCallback: () => void, submitButton: HTMLElement | null): void {
    const levelButtons = document.querySelectorAll(`[data-level="${level}"].prediction-btn`)
    
    levelButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        const btn = e.currentTarget as HTMLElement
        const prediction = btn.dataset.prediction as 'A' | 'B'

        // Désélectionner les autres boutons du même niveau
        levelButtons.forEach(b => b.classList.remove('!bg-blue-500', '!bg-purple-500', '!text-white'))

        // Sélectionner le bouton cliqué
        btn.classList.add(prediction === 'A' ? '!bg-blue-500' : '!bg-purple-500', '!text-white')

        // Enregistrer la prédiction
        predictions[`level${level}`] = prediction

        // Reset des prédictions suivantes si on change un niveau précédent
        if (level === 1 && predictions.level2) {
          delete predictions.level2
          delete predictions.level3
        } else if (level === 2 && predictions.level3) {
          delete predictions.level3
        }

        // Mettre à jour les niveaux suivants
        updateCallback()

        // Activer le bouton de soumission si toutes les prédictions sont faites
        if (Object.keys(predictions).length === 3 && submitButton) {
          submitButton.removeAttribute('disabled')
        } else if (submitButton) {
          submitButton.setAttribute('disabled', 'true')
        }
      })
    })
  }

  /**
   * Gérer la réponse d'un joueur
   */
  private handlePlayerAnswer(currentTurn: GameTurn, answer: 'A' | 'B'): void {
    if (!this.currentPyramid) return
    
    const updatedTurn = gameLogic.processPlayerAnswer(currentTurn, answer, this.currentPyramid)
    
    // TODO: Envoyer la mise à jour via Firebase
    console.log('Réponse du joueur:', answer, 'Tour mis à jour:', updatedTurn)
    
    // Si c'est la dernière question, passer aux prédictions
    if (updatedTurn.currentLevel > 3) {
      // Transition vers l'étape de prédictions
      this.gameFlowManager.dispatch({ 
        type: 'SUBMIT_ANSWER', 
        playerId: currentTurn.activePlayerId, 
        questionId: `level${currentTurn.currentLevel}`, 
        answer 
      })
    } else {
      // Recharger l'interface avec la question suivante
      this.showGame({ ...this.gameFlowManager.getState(), currentTurn: updatedTurn } as any)
    }
  }

  /**
   * Gérer la soumission des prédictions
   */
  private handleSubmitPredictions(currentTurn: GameTurn, predictions: Record<string, 'A' | 'B'>): void {
    const currentUserId = this.authService.getCurrentUser()?.uid
    if (!currentUserId) return
    
    const playerPredictions: PlayerPredictions = {
      targetPlayerId: currentTurn.activePlayerId,
      predictions: {
        level1: predictions.level1,
        level2: predictions.level2,
        level3: predictions.level3
      }
    }
    
    // TODO: Envoyer les prédictions via Firebase
    console.log('Prédictions soumises:', playerPredictions)
    
    this.gameFlowManager.dispatch({ 
      type: 'SUBMIT_PREDICTIONS', 
      playerId: currentUserId, 
      predictions: playerPredictions 
    })
  }
}