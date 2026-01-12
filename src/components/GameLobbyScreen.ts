import { GAME_CONFIG, GAME_THEME } from '@/game/gameConfig'
import { GameState } from '@/types/gameFlow'
import QRCode from 'qrcode'
import { URLConfig } from '@/utils/urlConfig'

/**
 * Écran de lobby avec QR code et gestion des joueurs
 * 
 * Cinquième étape : attendre les joueurs, afficher QR code, gérer les statuts "prêt"
 */
export class GameLobbyScreen {
  private container: HTMLElement
  private gameState: GameState
  private onStartGame: () => void
  private onUpdatePlayerReady: (playerId: string, isReady: boolean) => void
  private qrCodeDataUrl: string | null = null

  constructor(
    container: HTMLElement,
    gameState: GameState,
    onStartGame: () => void,
    onUpdatePlayerReady: (playerId: string, isReady: boolean) => void
  ) {
    this.container = container
    this.gameState = gameState
    this.onStartGame = onStartGame
    this.onUpdatePlayerReady = onUpdatePlayerReady
    this.render()
  }

  private async render(): Promise<void> {
    // Générer le QR code avec URL intelligente
    const gameUrl = URLConfig.getJoinGameURL(this.gameState.gameId)
    const qrCodeDataUrl = await QRCode.toDataURL(gameUrl, {
      width: 200,
      margin: 2,
      color: {
        dark: '#1f2937',
        light: '#ffffff'
      }
    })
    
    // Vérifier si on a un problème d'URL
    const urlConfig = URLConfig.getNetworkInstructions()
    URLConfig.showWarningIfNeeded()

    this.container.innerHTML = `
      <div class="game-lobby min-h-screen bg-gradient-to-br from-accent-400 via-secondary-400 to-primary-400 relative overflow-hidden">
        <!-- Éléments décoratifs -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute top-16 left-8 w-32 h-32 bg-white/10 rounded-full"></div>
          <div class="absolute bottom-20 right-10 w-20 h-20 bg-white/5 rounded-full"></div>
        </div>

        <div class="relative z-10 min-h-screen flex flex-col justify-center px-4 py-8">
          
          <!-- En-tête -->
          <div class="text-center mb-8">
            <div class="text-5xl mb-4 animate-wiggle">${GAME_THEME.gameIcon}</div>
            <h1 class="text-2xl font-black text-white mb-2 drop-shadow-lg">Lobby</h1>
            <p class="text-white/90 font-medium">Invitez vos amis !</p>
          </div>

          <div class="max-w-sm mx-auto space-y-6">
            
            <!-- Code de la partie -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 text-center">
              <div class="text-3xl mb-3">🔑</div>
              <h2 class="text-lg font-black text-gray-800 mb-4">Code de la partie</h2>
              
              <div class="bg-gradient-to-r from-fun-pink via-fun-purple to-fun-blue text-white rounded-2xl p-6 mb-4">
                <div class="text-2xl font-black tracking-widest" id="game-code">
                  ${this.gameState.gameId}
                </div>
              </div>
              
              <button 
                id="copy-code-btn" 
                class="w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
              >
                📋 Copier
              </button>
            </div>

            <!-- QR Code -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 text-center">
              <div class="text-3xl mb-3">📱</div>
              <h2 class="text-lg font-black text-gray-800 mb-4">QR Code</h2>
              
              <div class="bg-gray-50 rounded-2xl p-4 mb-4">
                <img 
                  src="${qrCodeDataUrl}" 
                  alt="QR Code" 
                  class="mx-auto rounded-xl"
                  style="width: 150px; height: 150px;"
                >
              </div>
              
              <!-- Statut du QR Code -->
              <div class="mb-4 text-sm">
                ${urlConfig.isLocalhost ? `
                  <div class="bg-orange-100 border border-orange-300 text-orange-800 px-3 py-2 rounded-lg">
                    ⚠️ QR code localhost - Fonctionne seulement sur cet appareil
                  </div>
                  <div class="mt-2 text-xs text-gray-600">
                    <strong>Pour les autres appareils:</strong><br>
                    • npm run dev:network<br>
                    • Ou déployer en ligne
                  </div>
                ` : `
                  <div class="bg-green-100 border border-green-300 text-green-800 px-3 py-2 rounded-lg">
                    ✅ QR code fonctionnel sur réseau
                  </div>
                  <div class="mt-1 text-xs text-gray-600">
                    URL: ${gameUrl}
                  </div>
                `}
              </div>
              
              <button 
                id="share-qr-btn" 
                class="w-full bg-gradient-to-r from-fun-green to-fun-blue text-white font-bold py-3 rounded-xl hover:shadow-lg transition-all"
              >
                📤 Partager
              </button>
            </div>

            <!-- Liste des joueurs -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
              <div class="text-center mb-4">
                <div class="text-3xl mb-2">👥</div>
                <h2 class="text-lg font-black text-gray-800">Joueurs</h2>
                <div class="text-sm text-gray-600 font-medium">
                  <span id="player-count">${Object.keys(this.gameState.players).length}</span>/${this.gameState.setup.maxPlayers}
                </div>
              </div>

              <!-- Barre de progression -->
              <div class="mb-4">
                <div class="flex items-center justify-between text-xs text-gray-600 mb-2 font-medium">
                  <span>Progression</span>
                  <span id="ready-count">${this.getReadyPlayersCount()}/${Object.keys(this.gameState.players).length} prêts</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    id="progress-bar"
                    class="bg-gradient-to-r from-fun-green to-fun-blue h-2 rounded-full transition-all duration-500"
                    style="width: ${this.getProgressPercentage()}%"
                  ></div>
                </div>
              </div>

              <!-- Liste des joueurs -->
              <div id="players-list" class="space-y-2 mb-4">
                ${this.renderPlayersList()}
              </div>

              <!-- Statut -->
              <div class="text-center mb-4">
                ${Object.keys(this.gameState.players).length < GAME_CONFIG.minPlayers ? `
                  <div class="bg-warning-100 border-2 border-warning-300 rounded-xl p-3">
                    <div class="text-warning-600 text-2xl mb-1">⚠️</div>
                    <p class="text-warning-800 font-black text-sm">
                      ${GAME_CONFIG.minPlayers - Object.keys(this.gameState.players).length} joueur${GAME_CONFIG.minPlayers - Object.keys(this.gameState.players).length > 1 ? 's' : ''} manquant${GAME_CONFIG.minPlayers - Object.keys(this.gameState.players).length > 1 ? 's' : ''}
                    </p>
                  </div>
                ` : this.areAllPlayersReady() ? `
                  <div class="bg-success-100 border-2 border-success-300 rounded-xl p-3">
                    <div class="text-success-600 text-2xl mb-1">✅</div>
                    <p class="text-success-800 font-black text-sm">
                      Tous prêts !
                    </p>
                  </div>
                ` : `
                  <div class="bg-primary-100 border-2 border-primary-300 rounded-xl p-3">
                    <div class="text-primary-600 text-2xl mb-1">⏳</div>
                    <p class="text-primary-800 font-black text-sm">
                      En attente...
                    </p>
                  </div>
                `}
              </div>

              <!-- Bouton principal -->
              <button 
                id="start-game-btn" 
                class="w-full text-lg py-4 rounded-2xl font-black shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 ${this.canStartGame() ? 'bg-gradient-to-r from-fun-green via-fun-blue to-fun-purple text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}"
                ${!this.canStartGame() ? 'disabled' : ''}
              >
                ${this.canStartGame() ? '🚀 Lancer !' : '⏳ Attendre...'}
              </button>
            </div>

            <!-- Actions secondaires -->
            <div class="grid grid-cols-2 gap-3">
              <button 
                id="modify-settings-btn" 
                class="bg-white/20 backdrop-blur-sm text-white font-bold py-3 rounded-xl hover:bg-white/30 transition-colors"
              >
                ⚙️ Config
              </button>
              
              <button 
                id="cancel-game-btn" 
                class="bg-white/20 backdrop-blur-sm text-white font-bold py-3 rounded-xl hover:bg-red-500/50 transition-colors"
              >
                ❌ Annuler
              </button>
            </div>
          </div>
        </div>
      </div>
    `

    this.setupEventListeners()
  }

  private renderPlayersList(): string {
    const players = Object.values(this.gameState.players)
    
    return players.map(player => `
      <div class="flex items-center justify-between p-3 rounded-xl ${player.isReady ? 'bg-gradient-to-r from-green-100 to-blue-100 border-2 border-green-300' : 'bg-gray-100 border-2 border-gray-200'}"
        <div class="flex items-center">
          <!-- Avatar du joueur -->
          <div class="w-10 h-10 rounded-full flex items-center justify-center mr-3 ${player.isHost ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : player.isReady ? 'bg-gradient-to-r from-green-500 to-blue-500' : 'bg-gray-400'} text-white font-black text-sm"
            ${player.isHost ? '👑' : player.name.charAt(0).toUpperCase()}
          </div>
          
          <!-- Informations du joueur -->
          <div>
            <div class="font-black text-gray-800 text-sm flex items-center">
              ${player.name}
              ${player.isHost ? '<span class="ml-2 text-xs bg-yellow-100 text-orange-600 px-2 py-0.5 rounded-full font-bold">Hôte</span>' : ''}
            </div>
            <div class="text-xs ${player.isConnected ? 'text-green-600' : 'text-red-500'} font-medium"
              ${player.isConnected ? '🟢 En ligne' : '🔴 Hors ligne'}
            </div>
          </div>
        </div>

        <!-- Statut prêt -->
        <div class="flex items-center space-x-2">
          ${player.isHost ? `
            <span class="text-xs text-gray-600 font-bold">👑</span>
          ` : `
            <button 
              class="ready-toggle-btn px-3 py-1.5 rounded-lg text-xs font-black transition-all ${player.isReady ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}"
              data-player-id="${player.id}"
            >
              ${player.isReady ? '✅' : '⏳'}
            </button>
          `}
        </div>
      </div>
    `).join('')
  }

  private setupEventListeners(): void {
    // Copier le code de la partie
    const copyCodeBtn = document.getElementById('copy-code-btn')
    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(this.gameState.gameId)
        this.showToast('Code copié dans le presse-papier !')
      })
    }

    // Partager le QR code
    const shareQrBtn = document.getElementById('share-qr-btn')
    if (shareQrBtn) {
      shareQrBtn.addEventListener('click', () => {
        this.shareQRCode()
      })
    }

    // Copier le lien direct
    const copyLinkBtn = document.getElementById('copy-link-btn')
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', () => {
        const gameUrl = `${window.location.origin}?join=${this.gameState.gameId}`
        navigator.clipboard.writeText(gameUrl)
        this.showToast('Lien copié dans le presse-papier !')
      })
    }

    // Boutons de statut "prêt"
    const readyButtons = document.querySelectorAll('.ready-toggle-btn')
    readyButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        const playerId = (e.target as HTMLElement).dataset.playerId
        if (playerId) {
          const player = this.gameState.players[playerId]
          if (player) {
            this.onUpdatePlayerReady(playerId, !player.isReady)
          }
        }
      })
    })

    // Démarrer la partie
    const startBtn = document.getElementById('start-game-btn')
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (this.canStartGame()) {
          this.animateStartGame()
        }
      })
    }

    // Modifier les paramètres
    const modifyBtn = document.getElementById('modify-settings-btn')
    if (modifyBtn) {
      modifyBtn.addEventListener('click', () => {
        // TODO: Retour à l'écran de configuration
        console.log('Modifier les paramètres')
      })
    }

    // Annuler la partie
    const cancelBtn = document.getElementById('cancel-game-btn')
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        if (confirm('Êtes-vous sûr de vouloir annuler cette partie ?')) {
          // TODO: Implémenter l'annulation
          console.log('Annuler la partie')
        }
      })
    }
  }

  private getReadyPlayersCount(): number {
    return Object.values(this.gameState.players).filter(player => player.isReady || player.isHost).length
  }

  private getProgressPercentage(): number {
    const totalPlayers = Object.keys(this.gameState.players).length
    if (totalPlayers === 0) return 0
    
    const readyPlayers = this.getReadyPlayersCount()
    return Math.round((readyPlayers / totalPlayers) * 100)
  }

  private areAllPlayersReady(): boolean {
    const players = Object.values(this.gameState.players)
    return players.length > 0 && players.every(player => player.isReady || player.isHost)
  }

  private canStartGame(): boolean {
    const playerCount = Object.keys(this.gameState.players).length
    return playerCount >= GAME_CONFIG.minPlayers && this.areAllPlayersReady()
  }

  private animateStartGame(): void {
    const startBtn = document.getElementById('start-game-btn')
    if (startBtn) {
      startBtn.textContent = '🎮 Démarrage de la partie...'
      startBtn.classList.add('animate-pulse')
      
      // Compte à rebours
      let countdown = 3
      const countdownInterval = setInterval(() => {
        startBtn.textContent = `🚀 Démarrage dans ${countdown}...`
        countdown--
        
        if (countdown < 0) {
          clearInterval(countdownInterval)
          this.onStartGame()
        }
      }, 1000)
    }
  }

  private async shareQRCode(): void {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Rejoindre la partie ${GAME_CONFIG.name}`,
          text: `Rejoignez ma partie de ${GAME_CONFIG.name} !`,
          url: `${window.location.origin}?join=${this.gameState.gameId}`
        })
      } else {
        // Fallback : copier l'URL
        const gameUrl = `${window.location.origin}?join=${this.gameState.gameId}`
        await navigator.clipboard.writeText(gameUrl)
        this.showToast('Lien de la partie copié !')
      }
    } catch (error) {
      console.error('Erreur lors du partage:', error)
      this.showToast('Erreur lors du partage')
    }
  }

  private showToast(message: string): void {
    // Créer un toast temporaire
    const toast = document.createElement('div')
    toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300'
    toast.textContent = message
    
    document.body.appendChild(toast)
    
    // Animation d'entrée
    setTimeout(() => {
      toast.classList.remove('translate-x-full')
    }, 100)
    
    // Suppression automatique
    setTimeout(() => {
      toast.classList.add('translate-x-full')
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast)
        }
      }, 300)
    }, 3000)
  }

  /**
   * Mettre à jour l'affichage avec le nouvel état
   */
  updateGameState(newGameState: GameState): void {
    this.gameState = newGameState
    
    // Mettre à jour le compteur de joueurs
    const playerCountElement = document.getElementById('player-count')
    if (playerCountElement) {
      playerCountElement.textContent = Object.keys(this.gameState.players).length.toString()
    }

    // Mettre à jour le compteur de joueurs prêts
    const readyCountElement = document.getElementById('ready-count')
    if (readyCountElement) {
      readyCountElement.textContent = `${this.getReadyPlayersCount()}/${Object.keys(this.gameState.players).length} prêts`
    }

    // Mettre à jour la barre de progression
    const progressBar = document.getElementById('progress-bar')
    if (progressBar) {
      progressBar.style.width = `${this.getProgressPercentage()}%`
    }

    // Mettre à jour la liste des joueurs
    const playersListElement = document.getElementById('players-list')
    if (playersListElement) {
      playersListElement.innerHTML = this.renderPlayersList()
      
      // Réattacher les event listeners pour les nouveaux boutons
      const readyButtons = playersListElement.querySelectorAll('.ready-toggle-btn')
      readyButtons.forEach(button => {
        button.addEventListener('click', (e) => {
          const playerId = (e.target as HTMLElement).dataset.playerId
          if (playerId) {
            const player = this.gameState.players[playerId]
            if (player) {
              this.onUpdatePlayerReady(playerId, !player.isReady)
            }
          }
        })
      })
    }

    // Mettre à jour le bouton de démarrage
    const startBtn = document.getElementById('start-game-btn')
    if (startBtn) {
      const canStart = this.canStartGame()
      startBtn.disabled = !canStart
      startBtn.textContent = canStart ? '🚀 Lancer la partie' : '⏳ En attente des joueurs'
      
      if (canStart) {
        startBtn.classList.remove('btn-disabled')
        startBtn.classList.add('btn-primary')
      } else {
        startBtn.classList.add('btn-disabled')
        startBtn.classList.remove('btn-primary')
      }
    }
  }
}


