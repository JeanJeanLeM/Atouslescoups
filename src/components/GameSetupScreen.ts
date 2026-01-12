import { GAME_CONFIG, GAME_THEME } from '@/game/gameConfig'
import { GameSetup, Player } from '@/types/gameFlow'

/**
 * Écran de configuration de partie
 * 
 * Quatrième étape : paramétrer la partie, nombre de joueurs, configurations supplémentaires
 */
export class GameSetupScreen {
  private container: HTMLElement
  private currentPlayer: Player
  private gameSetup: GameSetup
  private onStartLobby: (setup: GameSetup) => void

  constructor(
    container: HTMLElement,
    currentPlayer: Player,
    initialSetup: GameSetup,
    onStartLobby: (setup: GameSetup) => void
  ) {
    this.container = container
    this.currentPlayer = currentPlayer
    this.gameSetup = { ...initialSetup }
    this.onStartLobby = onStartLobby
    this.render()
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="game-setup min-h-screen bg-gradient-to-br from-success-400 via-primary-400 to-secondary-400 relative overflow-hidden">
        <!-- Éléments décoratifs -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute top-10 right-8 w-24 h-24 bg-white/10 rounded-full"></div>
          <div class="absolute bottom-16 left-6 w-20 h-20 bg-white/5 rounded-full"></div>
        </div>

        <div class="relative z-10 min-h-screen flex flex-col justify-center px-4 py-8">
          
          <!-- En-tête -->
          <div class="text-center mb-8">
            <div class="text-5xl mb-4 animate-wiggle">${GAME_THEME.gameIcon}</div>
            <h1 class="text-2xl font-black text-white mb-2 drop-shadow-lg">Configuration</h1>
            <p class="text-white/90 font-medium">Prépare ta partie !</p>
          </div>

          <div class="max-w-sm mx-auto space-y-6">
            
            <!-- Nombre de joueurs -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
              <div class="text-center mb-4">
                <div class="text-3xl mb-2">👥</div>
                <h2 class="text-lg font-black text-gray-800">Joueurs</h2>
              </div>
              
              <div class="flex items-center justify-center space-x-4">
                <button id="decrease-players" class="w-12 h-12 bg-gradient-to-br from-fun-pink to-fun-purple text-white rounded-full flex items-center justify-center font-black text-xl hover:scale-110 transition-transform">-</button>
                <div class="text-center">
                  <div id="player-count" class="text-3xl font-black text-gray-800">${this.gameSetup.maxPlayers}</div>
                  <div class="text-xs text-gray-500 font-medium">max</div>
                </div>
                <button id="increase-players" class="w-12 h-12 bg-gradient-to-br from-fun-green to-fun-blue text-white rounded-full flex items-center justify-center font-black text-xl hover:scale-110 transition-transform">+</button>
              </div>
              
              <div class="mt-4 text-center">
                <div class="text-xs text-gray-500 font-medium">
                  Min: ${GAME_CONFIG.minPlayers} • Max: ${GAME_CONFIG.maxPlayers}
                </div>
              </div>
            </div>

            <!-- Mode de jeu -->
            <div class="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
              <div class="text-center mb-4">
                <div class="text-3xl mb-2">📱</div>
                <h2 class="text-lg font-black text-gray-800">Mode</h2>
              </div>
              
              <div class="space-y-3">
                <label class="block cursor-pointer">
                  <input 
                    type="radio" 
                    name="gameMode" 
                    value="online" 
                    class="sr-only"
                    ${this.gameSetup.gameMode === 'online' ? 'checked' : ''}
                  >
                  <div class="p-4 rounded-2xl border-3 transition-all ${this.gameSetup.gameMode === 'online' ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}">
                    <div class="flex items-center">
                      <div class="text-2xl mr-3">🌐</div>
                      <div>
                        <div class="font-black text-gray-800">Multi-appareils</div>
                        <div class="text-xs text-gray-600 font-medium">Chacun son téléphone</div>
                      </div>
                    </div>
                  </div>
                </label>
                
                <label class="block cursor-pointer">
                  <input 
                    type="radio" 
                    name="gameMode" 
                    value="local" 
                    class="sr-only"
                    ${this.gameSetup.gameMode === 'local' ? 'checked' : ''}
                  >
                  <div class="p-4 rounded-2xl border-3 transition-all ${this.gameSetup.gameMode === 'local' ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}">
                    <div class="flex items-center">
                      <div class="text-2xl mr-3">📱</div>
                      <div>
                        <div class="font-black text-gray-800">Local</div>
                        <div class="text-xs text-gray-600 font-medium">Un seul appareil</div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Paramètres personnalisés -->
            ${GAME_CONFIG.customSettings.length > 0 ? `
              <div class="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
                <div class="text-center mb-4">
                  <div class="text-3xl mb-2">⚙️</div>
                  <h2 class="text-lg font-black text-gray-800">Options</h2>
                </div>
                
                <div class="space-y-4">
                  ${GAME_CONFIG.customSettings.map(setting => this.renderCustomSetting(setting)).join('')}
                </div>
              </div>
            ` : ''}

            <!-- Informations sur l'hôte -->
            <div class="bg-gradient-to-r from-fun-yellow via-fun-orange to-fun-pink text-white rounded-3xl shadow-2xl p-6">
              <div class="text-center">
                <div class="text-4xl mb-3">👑</div>
                <h2 class="text-lg font-black mb-2">Tu es l'hôte !</h2>
                <div class="flex items-center justify-center">
                  <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-3">
                    <span class="text-xl">👤</span>
                  </div>
                  <div class="text-left">
                    <div class="font-black">${this.currentPlayer.name}</div>
                    <div class="text-white/80 text-sm font-medium">Organisateur</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Boutons d'action -->
            <div class="space-y-4">
              <button 
                id="start-lobby-btn" 
                class="w-full bg-gradient-to-r from-fun-green via-fun-blue to-fun-purple text-white font-black text-xl py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                🚀 Créer la partie
              </button>

              <button 
                id="back-btn" 
                class="w-full bg-white/20 backdrop-blur-sm text-white font-bold py-3 rounded-xl hover:bg-white/30 transition-colors"
              >
                ← Retour
              </button>
            </div>
          </div>
        </div>
      </div>
    `

    this.setupEventListeners()
  }

  private renderCustomSetting(setting: any): string {
    const currentValue = this.gameSetup.customSettings[setting.key] || setting.default

    switch (setting.type) {
      case 'number':
        return `
          <div class="setting-item">
            <label class="block text-sm font-black text-gray-800 mb-2 text-center">
              ${setting.label}
            </label>
            <input 
              type="number" 
              id="setting-${setting.key}"
              class="w-full text-center text-lg font-bold py-3 rounded-xl border-3 border-gray-200 focus:border-primary-400 focus:outline-none transition-colors"
              value="${currentValue}"
              min="1"
            >
          </div>
        `

      case 'boolean':
        return `
          <div class="setting-item">
            <label class="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-gray-50 transition-colors">
              <span class="text-sm font-black text-gray-800">${setting.label}</span>
              <div class="relative">
                <input 
                  type="checkbox" 
                  id="setting-${setting.key}"
                  class="sr-only"
                  ${currentValue ? 'checked' : ''}
                >
                <div class="toggle-bg w-12 h-6 rounded-full shadow-inner transition-colors ${currentValue ? 'bg-gradient-to-r from-fun-green to-fun-blue' : 'bg-gray-300'}"></div>
                <div class="toggle-dot absolute w-5 h-5 bg-white rounded-full shadow top-0.5 transition-transform ${currentValue ? 'translate-x-6' : 'translate-x-0.5'}"></div>
              </div>
            </label>
          </div>
        `

      case 'select':
        return `
          <div class="setting-item">
            <label class="block text-sm font-black text-gray-800 mb-2 text-center">
              ${setting.label}
            </label>
            <select id="setting-${setting.key}" class="w-full text-center text-lg font-bold py-3 rounded-xl border-3 border-gray-200 focus:border-primary-400 focus:outline-none transition-colors bg-white">
              ${setting.options?.map((option: string) => `
                <option value="${option}" ${option === currentValue ? 'selected' : ''}>
                  ${option}
                </option>
              `).join('')}
            </select>
          </div>
        `

      default:
        return ''
    }
  }

  private setupEventListeners(): void {
    // Contrôles du nombre de joueurs
    const decreaseBtn = document.getElementById('decrease-players')
    const increaseBtn = document.getElementById('increase-players')
    const playerCountElement = document.getElementById('player-count')

    if (decreaseBtn && increaseBtn && playerCountElement) {
      decreaseBtn.addEventListener('click', () => {
        if (this.gameSetup.maxPlayers > GAME_CONFIG.minPlayers) {
          this.gameSetup.maxPlayers--
          this.updatePlayerCount()
        }
      })

      increaseBtn.addEventListener('click', () => {
        if (this.gameSetup.maxPlayers < GAME_CONFIG.maxPlayers) {
          this.gameSetup.maxPlayers++
          this.updatePlayerCount()
        }
      })
    }

    // Mode de jeu
    const gameModeInputs = document.querySelectorAll('input[name="gameMode"]')
    gameModeInputs.forEach(input => {
      input.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement
        this.gameSetup.gameMode = target.value as 'local' | 'online'
        this.updateGameModeDisplay()
        this.updatePreview()
      })
    })

    // Paramètres personnalisés
    GAME_CONFIG.customSettings.forEach(setting => {
      const element = document.getElementById(`setting-${setting.key}`)
      if (element) {
        element.addEventListener('change', () => {
          this.updateCustomSetting(setting.key, element)
        })
      }
    })

    // Bouton créer la partie
    const startBtn = document.getElementById('start-lobby-btn')
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.validateAndStart()
      })
    }

    // Bouton retour
    const backBtn = document.getElementById('back-btn')
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        // TODO: Implémenter le retour au menu
        console.log('Retour au menu')
      })
    }
  }

  private updatePlayerCount(): void {
    const playerCountElement = document.getElementById('player-count')
    const previewElement = document.getElementById('preview-players')
    
    if (playerCountElement) {
      playerCountElement.textContent = this.gameSetup.maxPlayers.toString()
    }
    
    if (previewElement) {
      previewElement.textContent = `${this.gameSetup.maxPlayers} maximum`
    }

    // Mettre à jour les boutons
    const decreaseBtn = document.getElementById('decrease-players')
    const increaseBtn = document.getElementById('increase-players')
    
    if (decreaseBtn) {
      decreaseBtn.disabled = this.gameSetup.maxPlayers <= GAME_CONFIG.minPlayers
    }
    
    if (increaseBtn) {
      increaseBtn.disabled = this.gameSetup.maxPlayers >= GAME_CONFIG.maxPlayers
    }
  }

  private updateGameModeDisplay(): void {
    // Mettre à jour l'affichage visuel des modes
    const labels = document.querySelectorAll('label')
    labels.forEach(label => {
      const input = label.querySelector('input[name="gameMode"]') as HTMLInputElement
      if (input) {
        if (input.checked) {
          label.classList.add('border-blue-500', 'bg-blue-50')
          label.classList.remove('border-gray-200')
        } else {
          label.classList.remove('border-blue-500', 'bg-blue-50')
          label.classList.add('border-gray-200')
        }
      }
    })
  }

  private updateCustomSetting(key: string, element: HTMLElement): void {
    const setting = GAME_CONFIG.customSettings.find(s => s.key === key)
    if (!setting) return

    let value: any

    switch (setting.type) {
      case 'number':
        value = parseInt((element as HTMLInputElement).value)
        break
      case 'boolean':
        value = (element as HTMLInputElement).checked
        break
      case 'select':
        value = (element as HTMLSelectElement).value
        break
      default:
        value = (element as HTMLInputElement).value
    }

    this.gameSetup.customSettings[key] = value
    this.updatePreview()
  }

  private updatePreview(): void {
    // Mettre à jour l'aperçu du mode de jeu
    const previewMode = document.getElementById('preview-mode')
    if (previewMode) {
      previewMode.textContent = this.gameSetup.gameMode === 'online' ? '🌐 Multi-appareils' : '📱 Local'
    }

    // Mettre à jour les paramètres personnalisés dans l'aperçu
    GAME_CONFIG.customSettings.forEach(setting => {
      const previewElement = document.getElementById(`preview-${setting.key}`)
      if (previewElement) {
        const value = this.gameSetup.customSettings[setting.key] || setting.default
        previewElement.textContent = value.toString()
      }
    })
  }

  private validateAndStart(): void {
    // Validation des paramètres
    if (this.gameSetup.maxPlayers < GAME_CONFIG.minPlayers) {
      alert(`Minimum ${GAME_CONFIG.minPlayers} joueurs requis`)
      return
    }

    if (this.gameSetup.maxPlayers > GAME_CONFIG.maxPlayers) {
      alert(`Maximum ${GAME_CONFIG.maxPlayers} joueurs autorisés`)
      return
    }

    // Animation du bouton
    const startBtn = document.getElementById('start-lobby-btn')
    if (startBtn) {
      startBtn.textContent = '🎮 Création de la partie...'
      startBtn.classList.add('animate-pulse')
      
      setTimeout(() => {
        this.onStartLobby(this.gameSetup)
      }, 1000)
    }
  }

  /**
   * Obtenir la configuration actuelle
   */
  getGameSetup(): GameSetup {
    return { ...this.gameSetup }
  }
}


