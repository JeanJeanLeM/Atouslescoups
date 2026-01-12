import { GAME_CONFIG, GAME_THEME } from '@/game/gameConfig'
import { Player } from '@/types/gameFlow'

/**
 * Écran de menu principal - Lancer ou Rejoindre une partie
 * 
 * Troisième étape du parcours utilisateur
 */
export class GameMenuScreen {
  private container: HTMLElement
  private currentPlayer: Player
  private onCreateGame: () => void
  private onJoinGame: (gameCode: string) => void

  constructor(
    container: HTMLElement, 
    currentPlayer: Player,
    onCreateGame: () => void,
    onJoinGame: (gameCode: string) => void
  ) {
    this.container = container
    this.currentPlayer = currentPlayer
    this.onCreateGame = onCreateGame
    this.onJoinGame = onJoinGame
    this.render()
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="game-menu min-h-screen bg-gradient-to-br from-primary-400 via-secondary-400 to-accent-400 relative overflow-hidden">
        <!-- Éléments décoratifs -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full"></div>
          <div class="absolute bottom-32 left-10 w-24 h-24 bg-white/5 rounded-full"></div>
        </div>

        <div class="relative z-10 min-h-screen flex flex-col justify-center px-4 py-8">
          
          <!-- En-tête avec profil joueur -->
          <div class="text-center mb-8">
            <div class="text-6xl mb-4 animate-wiggle">${GAME_THEME.gameIcon}</div>
            <h1 class="text-3xl font-black text-white mb-2 drop-shadow-lg">
              ${GAME_CONFIG.name}
            </h1>
            <p class="text-white/90 font-medium">Salut ${this.currentPlayer.name} ! 👋</p>
          </div>

          <!-- Actions principales - Mobile First -->
          <div class="max-w-sm mx-auto space-y-6">
            
            <!-- Lancer une partie -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl">
              <div class="text-center">
                <div class="text-5xl mb-4 animate-bounce-slow">🚀</div>
                <h2 class="text-xl font-black text-gray-800 mb-3">Lancer une partie</h2>
                
                <!-- Infos rapides -->
                <div class="grid grid-cols-3 gap-2 mb-4">
                  <div class="bg-gradient-to-br from-fun-pink to-fun-purple p-2 rounded-lg text-white text-center">
                    <div class="text-lg">👥</div>
                    <div class="text-xs font-bold">${GAME_CONFIG.minPlayers}-${GAME_CONFIG.maxPlayers}</div>
                  </div>
                  <div class="bg-gradient-to-br from-fun-green to-fun-blue p-2 rounded-lg text-white text-center">
                    <div class="text-lg">⏱️</div>
                    <div class="text-xs font-bold">${GAME_CONFIG.estimatedDuration}min</div>
                  </div>
                  <div class="bg-gradient-to-br from-fun-orange to-fun-yellow p-2 rounded-lg text-white text-center">
                    <div class="text-lg">${GAME_THEME.roundIcon}</div>
                    <div class="text-xs font-bold">${GAME_CONFIG.hasRounds ? GAME_CONFIG.maxRounds : '1'}</div>
                  </div>
                </div>

                <button 
                  id="create-game-btn" 
                  class="w-full bg-gradient-to-r from-fun-pink via-fun-purple to-fun-blue text-white font-black py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  🎮 Créer ma partie
                </button>
              </div>
            </div>

            <!-- Rejoindre une partie -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl">
              <div class="text-center">
                <div class="text-5xl mb-4 animate-pulse">🎯</div>
                <h2 class="text-xl font-black text-gray-800 mb-4">Rejoindre une partie</h2>
                
                <!-- Saisie du code -->
                <div class="mb-4">
                  <input 
                    type="text" 
                    id="game-code-input" 
                    class="w-full text-center text-2xl font-black uppercase tracking-widest py-4 rounded-2xl border-3 border-gray-200 focus:border-primary-400 focus:outline-none transition-colors" 
                    placeholder="ABCDEF"
                    maxlength="6"
                    autocomplete="off"
                  >
                </div>

                <button 
                  id="join-game-btn" 
                  class="w-full bg-gradient-to-r from-fun-green via-fun-blue to-fun-purple text-white font-black py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:transform-none"
                  disabled
                >
                  🔍 Rejoindre
                </button>

                <!-- Scanner QR Code et options avancées -->
                <div class="mt-3 space-y-2">
                  <button 
                    id="scan-qr-btn" 
                    class="w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    📷 Scanner QR
                  </button>
                  
                  <button 
                    id="advanced-join-btn" 
                    class="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 rounded-xl hover:shadow-lg transition-all transform hover:scale-105"
                  >
                    🚀 Écran de jointure avancé
                  </button>
                </div>
              </div>
            </div>

            <!-- Règles rapides -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl">
              <h3 class="text-lg font-black text-gray-800 mb-3 text-center">
                📋 Règles
              </h3>
              
              <div class="space-y-2">
                ${GAME_CONFIG.rules.slice(0, 2).map((rule, index) => `
                  <div class="flex items-start space-x-2">
                    <div class="w-6 h-6 bg-gradient-to-br from-primary-400 to-secondary-500 text-white rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                      ${index + 1}
                    </div>
                    <p class="text-gray-700 text-sm font-medium">${rule.length > 35 ? rule.substring(0, 35) + '...' : rule}</p>
                  </div>
                `).join('')}
                
                ${GAME_CONFIG.rules.length > 2 ? `
                  <button id="show-all-rules" class="w-full text-center text-primary-600 font-bold text-sm py-2 hover:text-primary-700 transition-colors">
                    + Voir toutes les règles
                  </button>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    `

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    // Bouton créer une partie
    const createBtn = document.getElementById('create-game-btn')
    if (createBtn) {
      createBtn.addEventListener('click', () => {
        this.animateButton(createBtn, '🎮 Création...')
        setTimeout(() => this.onCreateGame(), 500)
      })
    }

    // Bouton rejoindre une partie
    const joinBtn = document.getElementById('join-game-btn')
    const codeInput = document.getElementById('game-code-input') as HTMLInputElement
    
    if (joinBtn && codeInput) {
      // Validation en temps réel du code
      codeInput.addEventListener('input', () => {
        const code = codeInput.value.trim().toUpperCase()
        codeInput.value = code.replace(/[^A-Z]/g, '') // Seulement des lettres
        
        const isValid = code.length === 6
        joinBtn.disabled = !isValid
        
        if (isValid) {
          joinBtn.classList.remove('btn-disabled')
          joinBtn.classList.add('btn-primary')
        } else {
          joinBtn.classList.add('btn-disabled')
          joinBtn.classList.remove('btn-primary')
        }
      })

      // Rejoindre la partie
      const joinGame = () => {
        const code = codeInput.value.trim().toUpperCase()
        if (code.length === 6) {
          this.animateButton(joinBtn, '🔍 Recherche...')
          setTimeout(() => this.onJoinGame(code), 500)
        }
      }

      joinBtn.addEventListener('click', joinGame)
      codeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') joinGame()
      })
    }

    // Scanner QR Code
    const scanBtn = document.getElementById('scan-qr-btn')
    if (scanBtn) {
      scanBtn.addEventListener('click', () => {
        this.showQRScanner()
      })
    }

    // Écran de jointure avancé
    const advancedJoinBtn = document.getElementById('advanced-join-btn')
    if (advancedJoinBtn) {
      advancedJoinBtn.addEventListener('click', () => {
        this.showAdvancedJoinScreen()
      })
    }

    // Afficher toutes les règles
    const rulesBtn = document.getElementById('show-all-rules')
    if (rulesBtn) {
      rulesBtn.addEventListener('click', () => {
        this.showAllRules()
      })
    }
  }

  private animateButton(button: HTMLElement, loadingText: string): void {
    const originalText = button.textContent
    button.textContent = loadingText
    button.classList.add('animate-pulse')
    
    setTimeout(() => {
      button.textContent = originalText
      button.classList.remove('animate-pulse')
    }, 2000)
  }

  private showQRScanner(): void {
    // TODO: Implémenter le scanner QR avec la caméra
    alert('Scanner QR Code - À implémenter avec l\'API Camera')
  }

  private showAdvancedJoinScreen(): void {
    // Importer et utiliser le JoinGameScreen
    import('./JoinGameScreen').then(({ JoinGameScreen }) => {
      // Masquer le menu actuel
      this.container.style.display = 'none'
      
      // Créer un conteneur temporaire
      const tempContainer = document.createElement('div')
      tempContainer.className = 'join-screen-overlay'
      document.body.appendChild(tempContainer)
      
      // Créer l'écran de jointure
      const joinScreen = new JoinGameScreen(
        tempContainer,
        this.currentPlayer,
        (gameCode: string) => {
          // Succès - nettoyer et rejoindre
          document.body.removeChild(tempContainer)
          this.container.style.display = ''
          this.onJoinGame(gameCode)
        },
        () => {
          // Retour - nettoyer et restaurer
          document.body.removeChild(tempContainer)
          this.container.style.display = ''
        }
      )
    }).catch((error) => {
      console.error('Erreur lors du chargement de JoinGameScreen:', error)
      alert('Impossible de charger l\'écran de jointure avancé')
    })
  }

  private showAllRules(): void {
    // Modal avec toutes les règles
    const modal = document.createElement('div')
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-3xl w-full max-h-[80vh] overflow-y-auto">
        <div class="p-6">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-2xl font-bold text-gray-900">📋 Règles complètes</h3>
            <button id="close-rules-modal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
          </div>
          
          <div class="space-y-6">
            ${GAME_CONFIG.rules.map((rule, index) => `
              <div class="border-l-4 border-blue-500 pl-6 py-2">
                <h4 class="font-semibold text-gray-900 mb-2">Règle ${index + 1}</h4>
                <p class="text-gray-700 leading-relaxed">${rule}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `

    document.body.appendChild(modal)

    // Fermer la modal
    const closeBtn = modal.querySelector('#close-rules-modal')
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        document.body.removeChild(modal)
      })
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal)
      }
    })
  }

  /**
   * Mettre à jour les informations du joueur
   */
  updatePlayer(player: Player): void {
    this.currentPlayer = player
    const nameElement = this.container.querySelector('.text-gray-600')
    if (nameElement) {
      nameElement.textContent = `Prêt à jouer, ${player.name} ?`
    }
  }
}


