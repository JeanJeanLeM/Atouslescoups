import { GAME_CONFIG, GAME_THEME } from '@/game/gameConfig'
import { Player } from '@/types/gameFlow'
import { validateGameCode } from '@/utils/gameCode'
import { getFriendsSystem, Friend } from '@/core/friendsSystem'

// Types pour html5-qrcode
declare global {
  interface Window {
    Html5QrcodeScanner: any;
    Html5Qrcode: any;
  }
}

/**
 * Écran dédié pour rejoindre une partie existante
 * 
 * Options disponibles:
 * - Saisie manuelle d'un code de partie
 * - Scan d'un QR code avec la caméra
 * - Rejoindre un ami en ligne
 */
export class JoinGameScreen {
  private container: HTMLElement
  private currentPlayer: Player
  private onJoinSuccess: (gameCode: string) => void
  private onBackToMenu: () => void
  
  private qrScanner: any = null
  private isScanning: boolean = false
  private currentMode: 'manual' | 'camera' | 'friends' = 'manual'
  private friendsSystem = getFriendsSystem()
  private friendsList: Friend[] = []
  private friendsUnsubscribe: (() => void) | null = null

  constructor(
    container: HTMLElement,
    currentPlayer: Player,
    onJoinSuccess: (gameCode: string) => void,
    onBackToMenu: () => void
  ) {
    this.container = container
    this.currentPlayer = currentPlayer
    this.onJoinSuccess = onJoinSuccess
    this.onBackToMenu = onBackToMenu
    
    // Charger la bibliothèque html5-qrcode et la liste d'amis
    Promise.all([
      this.loadQRLibrary().catch(() => console.warn('QR library not loaded')),
      this.loadFriendsList().catch(() => console.warn('Friends list not loaded'))
    ]).finally(() => {
      this.render()
    })
  }

  private async loadQRLibrary(): Promise<void> {
    if (typeof window.Html5QrcodeScanner !== 'undefined') {
      return // Déjà chargé
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://unpkg.com/html5-qrcode'
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load QR code library'))
      document.head.appendChild(script)
    })
  }

  private async loadFriendsList(): Promise<void> {
    try {
      this.friendsList = await this.friendsSystem.getFriendsList()
      
      // S'abonner aux changements
      this.friendsUnsubscribe = this.friendsSystem.onFriendsStatusChange((friends) => {
        this.friendsList = friends
        if (this.currentMode === 'friends') {
          this.updateFriendsDisplay()
        }
      })
    } catch (error) {
      console.error('Erreur lors du chargement des amis:', error)
      this.friendsList = []
    }
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="join-game-screen min-h-screen bg-gradient-to-br from-primary-400 via-secondary-400 to-accent-400 relative overflow-hidden">
        <!-- Éléments décoratifs -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full"></div>
          <div class="absolute bottom-32 left-10 w-24 h-24 bg-white/5 rounded-full"></div>
          <div class="absolute top-1/3 left-5 w-16 h-16 bg-white/8 rounded-full"></div>
        </div>

        <div class="relative z-10 min-h-screen flex flex-col px-4 py-8">
          
          <!-- Header avec retour -->
          <div class="flex items-center justify-between mb-6">
            <button 
              id="back-btn" 
              class="flex items-center space-x-2 text-white/90 hover:text-white transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
              <span class="font-medium">Retour</span>
            </button>
            
            <div class="text-white/80 text-sm font-medium">
              Salut ${this.currentPlayer.name} ! 👋
            </div>
          </div>

          <!-- Titre principal -->
          <div class="text-center mb-8">
            <div class="text-6xl mb-4 animate-wiggle">${GAME_THEME.gameIcon}</div>
            <h1 class="text-3xl font-black text-white mb-2 drop-shadow-lg">
              Rejoindre une partie
            </h1>
            <p class="text-white/90 font-medium">
              Entre le code ou scanne le QR code de ton ami
            </p>
          </div>

          <!-- Sélecteur de mode -->
          <div class="max-w-2xl mx-auto mb-6">
            <div class="bg-white/20 backdrop-blur-sm rounded-2xl p-2 grid grid-cols-3 gap-2">
              <button 
                id="manual-mode-btn" 
                class="py-3 px-2 rounded-xl font-bold text-sm transition-all ${this.currentMode === 'manual' ? 'bg-white text-gray-800 shadow-lg' : 'text-white/80 hover:text-white'}"
              >
                ⌨️ Code
              </button>
              <button 
                id="camera-mode-btn" 
                class="py-3 px-2 rounded-xl font-bold text-sm transition-all ${this.currentMode === 'camera' ? 'bg-white text-gray-800 shadow-lg' : 'text-white/80 hover:text-white'}"
              >
                📷 QR Code
              </button>
              <button 
                id="friends-mode-btn" 
                class="py-3 px-2 rounded-xl font-bold text-sm transition-all ${this.currentMode === 'friends' ? 'bg-white text-gray-800 shadow-lg' : 'text-white/80 hover:text-white'}"
              >
                👥 Amis
              </button>
            </div>
          </div>

          <!-- Contenu principal -->
          <div class="flex-1 flex flex-col justify-center">
            <div class="max-w-sm mx-auto w-full">
              
              <!-- Mode saisie manuelle -->
              <div id="manual-mode" class="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl ${this.currentMode === 'manual' ? '' : 'hidden'}">
                <div class="text-center">
                  <div class="text-5xl mb-4 animate-pulse">🎯</div>
                  <h2 class="text-xl font-black text-gray-800 mb-6">Code de partie</h2>
                  
                  <!-- Saisie du code avec style amélioré -->
                  <div class="mb-6">
                    <input 
                      type="text" 
                      id="game-code-input" 
                      class="w-full text-center text-3xl font-black uppercase tracking-[0.3em] py-4 px-2 rounded-2xl border-3 border-gray-200 focus:border-primary-500 focus:outline-none transition-all duration-300 shadow-inner bg-gray-50" 
                      placeholder="ABCDEF"
                      maxlength="6"
                      autocomplete="off"
                    >
                    <div class="text-xs text-gray-500 mt-2 font-medium">
                      Code à 6 lettres fourni par l'organisateur
                    </div>
                  </div>

                  <!-- État de validation -->
                  <div id="validation-feedback" class="mb-4 h-6 flex items-center justify-center">
                    <!-- Messages dynamiques -->
                  </div>

                  <button 
                    id="join-game-btn" 
                    class="w-full bg-gradient-to-r from-fun-green via-fun-blue to-fun-purple text-white font-black py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed"
                    disabled
                  >
                    <span id="join-btn-text">🔍 Rejoindre la partie</span>
                    <span id="join-btn-loading" class="hidden">
                      <svg class="animate-spin h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </span>
                  </button>

                  <!-- Exemples de codes -->
                  <div class="mt-4 p-3 bg-gray-100 rounded-xl">
                    <div class="text-xs text-gray-600 font-medium mb-2">Exemples de codes:</div>
                    <div class="flex justify-center space-x-4 text-sm">
                      <button class="example-code font-mono bg-white px-2 py-1 rounded border hover:bg-gray-50" data-code="ABCDEF">ABC DEF</button>
                      <button class="example-code font-mono bg-white px-2 py-1 rounded border hover:bg-gray-50" data-code="XYZABC">XYZ ABC</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Mode scanner QR -->
              <div id="camera-mode" class="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl ${this.currentMode === 'camera' ? '' : 'hidden'}">
                <div class="text-center">
                  <div class="text-5xl mb-4 animate-bounce">📷</div>
                  <h2 class="text-xl font-black text-gray-800 mb-4">Scanner QR Code</h2>
                  
                  <!-- Zone de scan -->
                  <div class="mb-4">
                    <div id="qr-reader" class="w-full max-w-sm mx-auto rounded-xl overflow-hidden shadow-lg"></div>
                  </div>

                  <!-- Instructions et contrôles -->
                  <div id="scanner-instructions" class="space-y-3">
                    <div class="text-sm text-gray-600 font-medium">
                      🎯 Pointe ta caméra vers le QR code
                    </div>
                    
                    <button 
                      id="start-scan-btn" 
                      class="w-full bg-gradient-to-r from-fun-purple via-fun-pink to-fun-orange text-white font-black py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    >
                      🚀 Démarrer le scan
                    </button>

                    <div class="text-xs text-gray-500">
                      Assure-toi d'autoriser l'accès à ta caméra
                    </div>
                  </div>

                  <!-- Zone d'état du scanner -->
                  <div id="scanner-status" class="hidden">
                    <div class="flex items-center justify-center space-x-2 text-sm text-gray-600 mb-4">
                      <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span>Scanner actif - Recherche d'un QR code...</span>
                    </div>
                    
                    <button 
                      id="stop-scan-btn" 
                      class="w-full bg-gray-200 text-gray-800 font-bold py-3 rounded-xl hover:bg-gray-300 transition-colors"
                    >
                      ⏹️ Arrêter le scan
                    </button>
                  </div>

                  <!-- Erreurs caméra -->
                  <div id="camera-error" class="hidden">
                    <div class="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                      <div class="text-red-600 text-sm font-medium mb-2">
                        📵 Impossible d'accéder à la caméra
                      </div>
                      <div class="text-red-500 text-xs">
                        Vérifie les permissions ou utilise la saisie manuelle
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Mode amis -->
              <div id="friends-mode" class="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl ${this.currentMode === 'friends' ? '' : 'hidden'}">
                <div class="text-center">
                  <div class="text-5xl mb-4 animate-wiggle">👥</div>
                  <h2 class="text-xl font-black text-gray-800 mb-4">Rejoindre un ami</h2>
                  
                  <!-- Liste des amis -->
                  <div id="friends-list" class="space-y-3 max-h-96 overflow-y-auto">
                    ${this.renderFriendsList()}
                  </div>
                </div>
              </div>

            </div>
          </div>

          <!-- Aide et informations -->
          <div class="mt-8">
            <div class="max-w-sm mx-auto bg-white/20 backdrop-blur-sm rounded-2xl p-4">
              <h3 class="text-white font-bold mb-3 text-center">💡 Besoin d'aide ?</h3>
              <div class="space-y-2 text-white/90 text-sm">
                <div class="flex items-start space-x-2">
                  <span>🎮</span>
                  <span>Demande le code de partie à ton ami qui organise</span>
                </div>
                <div class="flex items-start space-x-2">
                  <span>📱</span>
                  <span>Il peut te montrer le QR code depuis son écran</span>
                </div>
                <div class="flex items-start space-x-2">
                  <span>✨</span>
                  <span>Le code fait exactement 6 lettres majuscules</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    `

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    // Bouton retour
    const backBtn = document.getElementById('back-btn')
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.cleanup()
        this.onBackToMenu()
      })
    }

    // Sélecteurs de mode
    const manualModeBtn = document.getElementById('manual-mode-btn')
    const cameraModeBtn = document.getElementById('camera-mode-btn')
    const friendsModeBtn = document.getElementById('friends-mode-btn')
    
    if (manualModeBtn && cameraModeBtn && friendsModeBtn) {
      manualModeBtn.addEventListener('click', () => this.switchMode('manual'))
      cameraModeBtn.addEventListener('click', () => this.switchMode('camera'))
      friendsModeBtn.addEventListener('click', () => this.switchMode('friends'))
    }

    // Mode saisie manuelle
    this.setupManualMode()
    
    // Mode scanner
    this.setupCameraMode()
  }

  private setupManualMode(): void {
    const codeInput = document.getElementById('game-code-input') as HTMLInputElement
    const joinBtn = document.getElementById('join-game-btn')
    
    if (!codeInput || !joinBtn) return

    // Validation en temps réel
    codeInput.addEventListener('input', () => {
      let code = codeInput.value.trim().toUpperCase()
      
      // Filtrer pour ne garder que les lettres
      code = code.replace(/[^A-Z]/g, '')
      codeInput.value = code
      
      // Validation visuelle
      this.updateValidationFeedback(code)
      
      // État du bouton
      const isValid = validateGameCode(code)
      joinBtn.disabled = !isValid
      
      if (isValid) {
        joinBtn.classList.remove('opacity-50')
        codeInput.classList.remove('border-red-300')
        codeInput.classList.add('border-green-400')
      } else {
        joinBtn.classList.add('opacity-50')
        codeInput.classList.remove('border-green-400')
        if (code.length > 0) {
          codeInput.classList.add('border-red-300')
        } else {
          codeInput.classList.remove('border-red-300')
        }
      }
    })

    // Rejoindre la partie
    const joinGame = () => {
      const code = codeInput.value.trim().toUpperCase()
      if (validateGameCode(code)) {
        this.joinGameWithCode(code)
      }
    }

    joinBtn.addEventListener('click', joinGame)
    codeInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') joinGame()
    })

    // Exemples de codes
    const exampleCodes = document.querySelectorAll('.example-code')
    exampleCodes.forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-code') || ''
        codeInput.value = code
        codeInput.dispatchEvent(new Event('input'))
        codeInput.focus()
      })
    })
  }

  private setupCameraMode(): void {
    const startScanBtn = document.getElementById('start-scan-btn')
    const stopScanBtn = document.getElementById('stop-scan-btn')
    
    if (startScanBtn) {
      startScanBtn.addEventListener('click', () => this.startQRScan())
    }
    
    if (stopScanBtn) {
      stopScanBtn.addEventListener('click', () => this.stopQRScan())
    }
  }

  private switchMode(mode: 'manual' | 'camera' | 'friends'): void {
    this.currentMode = mode
    
    // Arrêter le scan si on quitte le mode caméra
    if (mode !== 'camera' && this.isScanning) {
      this.stopQRScan()
    }
    
    // Mettre à jour l'affichage
    const manualDiv = document.getElementById('manual-mode')
    const cameraDiv = document.getElementById('camera-mode')
    const friendsDiv = document.getElementById('friends-mode')
    const manualBtn = document.getElementById('manual-mode-btn')
    const cameraBtn = document.getElementById('camera-mode-btn')
    const friendsBtn = document.getElementById('friends-mode-btn')
    
    // Masquer tous les modes
    manualDiv?.classList.add('hidden')
    cameraDiv?.classList.add('hidden')
    friendsDiv?.classList.add('hidden')
    
    // Réinitialiser tous les boutons
    manualBtn?.classList.remove('bg-white', 'text-gray-800', 'shadow-lg')
    manualBtn?.classList.add('text-white/80')
    cameraBtn?.classList.remove('bg-white', 'text-gray-800', 'shadow-lg')
    cameraBtn?.classList.add('text-white/80')
    friendsBtn?.classList.remove('bg-white', 'text-gray-800', 'shadow-lg')
    friendsBtn?.classList.add('text-white/80')
    
    // Afficher le mode sélectionné
    if (mode === 'manual') {
      manualDiv?.classList.remove('hidden')
      manualBtn?.classList.add('bg-white', 'text-gray-800', 'shadow-lg')
      manualBtn?.classList.remove('text-white/80')
      
      // Focus sur l'input
      const input = document.getElementById('game-code-input') as HTMLInputElement
      input?.focus()
    } else if (mode === 'camera') {
      cameraDiv?.classList.remove('hidden')
      cameraBtn?.classList.add('bg-white', 'text-gray-800', 'shadow-lg')
      cameraBtn?.classList.remove('text-white/80')
    } else if (mode === 'friends') {
      friendsDiv?.classList.remove('hidden')
      friendsBtn?.classList.add('bg-white', 'text-gray-800', 'shadow-lg')
      friendsBtn?.classList.remove('text-white/80')
      
      // Mettre à jour la liste des amis
      this.updateFriendsDisplay()
    }
  }

  private updateValidationFeedback(code: string): void {
    const feedback = document.getElementById('validation-feedback')
    if (!feedback) return
    
    if (code.length === 0) {
      feedback.innerHTML = ''
    } else if (code.length < 6) {
      feedback.innerHTML = `
        <div class="text-orange-600 text-sm flex items-center space-x-1">
          <span>⏳</span>
          <span>${code.length}/6 caractères</span>
        </div>
      `
    } else if (validateGameCode(code)) {
      feedback.innerHTML = `
        <div class="text-green-600 text-sm flex items-center space-x-1">
          <span>✅</span>
          <span>Code valide !</span>
        </div>
      `
    } else {
      feedback.innerHTML = `
        <div class="text-red-600 text-sm flex items-center space-x-1">
          <span>❌</span>
          <span>Format incorrect</span>
        </div>
      `
    }
  }

  private async startQRScan(): Promise<void> {
    if (typeof window.Html5QrcodeScanner === 'undefined') {
      this.showCameraError('Bibliothèque QR non disponible')
      return
    }

    const readerElement = document.getElementById('qr-reader')
    const instructionsElement = document.getElementById('scanner-instructions')
    const statusElement = document.getElementById('scanner-status')
    
    if (!readerElement) return

    try {
      // Masquer les instructions et afficher le statut
      instructionsElement?.classList.add('hidden')
      statusElement?.classList.remove('hidden')
      
      // Configuration du scanner
      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        disableFlip: false
      }

      // Créer le scanner
      this.qrScanner = new window.Html5QrcodeScanner(
        "qr-reader",
        config,
        false // verbose
      )

      // Callbacks
      const onScanSuccess = (decodedText: string) => {
        console.log('QR Code détecté:', decodedText)
        this.handleQRCodeDetected(decodedText)
      }

      const onScanFailure = (error: string) => {
        // Ne pas logger les erreurs normales de scan
        // console.warn('Scan error:', error)
      }

      // Démarrer le scanner
      this.qrScanner.render(onScanSuccess, onScanFailure)
      this.isScanning = true

    } catch (error) {
      console.error('Erreur lors du démarrage du scanner:', error)
      this.showCameraError('Impossible d\'accéder à la caméra')
    }
  }

  private stopQRScan(): void {
    if (this.qrScanner && this.isScanning) {
      try {
        this.qrScanner.clear()
      } catch (error) {
        console.warn('Erreur lors de l\'arrêt du scanner:', error)
      }
      
      this.qrScanner = null
      this.isScanning = false
      
      // Remettre l'interface
      const instructionsElement = document.getElementById('scanner-instructions')
      const statusElement = document.getElementById('scanner-status')
      const readerElement = document.getElementById('qr-reader')
      
      instructionsElement?.classList.remove('hidden')
      statusElement?.classList.add('hidden')
      
      if (readerElement) {
        readerElement.innerHTML = ''
      }
    }
  }

  private handleQRCodeDetected(qrCodeText: string): void {
    console.log('QR Code scanné:', qrCodeText)
    
    // Extraire le code de partie depuis l'URL ou directement
    let gameCode = this.extractGameCodeFromQR(qrCodeText)
    
    if (gameCode && validateGameCode(gameCode)) {
      // Arrêter le scan
      this.stopQRScan()
      
      // Afficher le succès
      this.showQRScanSuccess(gameCode)
      
      // Rejoindre après un délai
      setTimeout(() => {
        this.joinGameWithCode(gameCode!)
      }, 1000)
    } else {
      // QR code invalide
      this.showQRScanError('QR code invalide pour rejoindre une partie')
    }
  }

  private extractGameCodeFromQR(qrText: string): string | null {
    try {
      // Essayer d'extraire depuis une URL
      const url = new URL(qrText)
      const joinParam = url.searchParams.get('join')
      if (joinParam && validateGameCode(joinParam)) {
        return joinParam
      }
      
      // Essayer comme code direct
      const directCode = qrText.trim().toUpperCase()
      if (validateGameCode(directCode)) {
        return directCode
      }
      
      return null
    } catch {
      // Pas une URL, essayer comme code direct
      const directCode = qrText.trim().toUpperCase()
      return validateGameCode(directCode) ? directCode : null
    }
  }

  private showQRScanSuccess(gameCode: string): void {
    const statusElement = document.getElementById('scanner-status')
    if (statusElement) {
      statusElement.innerHTML = `
        <div class="bg-green-50 border border-green-200 rounded-xl p-4">
          <div class="text-green-700 font-bold flex items-center space-x-2 mb-2">
            <span>✅</span>
            <span>QR Code détecté !</span>
          </div>
          <div class="text-green-600 text-sm">
            Code de partie: <span class="font-mono font-bold">${gameCode}</span>
          </div>
          <div class="text-green-500 text-xs mt-1">
            Connexion en cours...
          </div>
        </div>
      `
    }
  }

  private showQRScanError(message: string): void {
    const statusElement = document.getElementById('scanner-status')
    if (statusElement) {
      statusElement.innerHTML = `
        <div class="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <div class="text-red-600 font-bold flex items-center space-x-2 mb-1">
            <span>❌</span>
            <span>Erreur de scan</span>
          </div>
          <div class="text-red-500 text-sm">${message}</div>
        </div>
        
        <button 
          onclick="this.parentElement.parentElement.querySelector('#start-scan-btn').click()"
          class="w-full bg-gradient-to-r from-fun-purple via-fun-pink to-fun-orange text-white font-bold py-3 rounded-xl"
        >
          🔄 Réessayer
        </button>
      `
    }
  }

  private showCameraError(message: string): void {
    const errorElement = document.getElementById('camera-error')
    const instructionsElement = document.getElementById('scanner-instructions')
    
    if (errorElement) {
      errorElement.classList.remove('hidden')
      errorElement.querySelector('.text-red-500')!.textContent = message
    }
    
    if (instructionsElement) {
      instructionsElement.classList.add('hidden')
    }
  }

  private async joinGameWithCode(gameCode: string): Promise<void> {
    const joinBtn = document.getElementById('join-game-btn')
    const joinBtnText = document.getElementById('join-btn-text')
    const joinBtnLoading = document.getElementById('join-btn-loading')
    
    if (joinBtn && joinBtnText && joinBtnLoading) {
      // État de chargement
      joinBtn.disabled = true
      joinBtnText.classList.add('hidden')
      joinBtnLoading.classList.remove('hidden')
      
      try {
        // Simuler la vérification du code (remplace par la vraie logique)
        await new Promise(resolve => setTimeout(resolve, 1500))
        
        // Succès
        this.cleanup()
        this.onJoinSuccess(gameCode)
        
      } catch (error) {
        console.error('Erreur lors de la connexion:', error)
        
        // Afficher l'erreur
        this.showJoinError('Impossible de rejoindre la partie. Vérifie le code.')
        
        // Restaurer le bouton
        joinBtn.disabled = false
        joinBtnText.classList.remove('hidden')
        joinBtnLoading.classList.add('hidden')
      }
    }
  }

  private showJoinError(message: string): void {
    const feedback = document.getElementById('validation-feedback')
    if (feedback) {
      feedback.innerHTML = `
        <div class="text-red-600 text-sm flex items-center space-x-1">
          <span>❌</span>
          <span>${message}</span>
        </div>
      `
      
      // Effacer après quelques secondes
      setTimeout(() => {
        const input = document.getElementById('game-code-input') as HTMLInputElement
        if (input) {
          input.dispatchEvent(new Event('input'))
        }
      }, 3000)
    }
  }

  private renderFriendsList(): string {
    if (this.friendsList.length === 0) {
      return `
        <div class="text-center py-8">
          <div class="text-4xl mb-3">😢</div>
          <p class="text-gray-600 font-medium mb-4">Aucun ami en ligne</p>
          <p class="text-sm text-gray-500">
            Ajoute des amis pour pouvoir rejoindre leurs parties facilement !
          </p>
        </div>
      `
    }
    
    const onlineFriends = this.friendsList.filter(f => f.isOnline && f.currentGameId)
    const offlineFriends = this.friendsList.filter(f => !f.isOnline || !f.currentGameId)
    
    let html = ''
    
    // Amis en ligne avec une partie en cours
    if (onlineFriends.length > 0) {
      html += `
        <div class="mb-4">
          <div class="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 text-left">
            En partie (${onlineFriends.length})
          </div>
          ${onlineFriends.map(friend => `
            <button 
              class="friend-join-btn w-full bg-gradient-to-r from-green-50 to-blue-50 hover:from-green-100 hover:to-blue-100 border-2 border-green-300 rounded-xl p-4 mb-2 transition-all duration-200 transform hover:scale-105"
              data-friend-id="${friend.id}"
              data-game-id="${friend.currentGameId}"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div class="relative">
                    <div class="text-3xl">${friend.avatar || '👤'}</div>
                    <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></div>
                  </div>
                  <div class="text-left">
                    <div class="font-bold text-gray-800">${friend.name}</div>
                    <div class="text-xs text-green-600 font-medium">🎮 En partie</div>
                  </div>
                </div>
                <div class="text-2xl">➡️</div>
              </div>
            </button>
          `).join('')}
        </div>
      `
    }
    
    // Amis en ligne mais sans partie
    if (offlineFriends.length > 0) {
      html += `
        <div>
          <div class="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 text-left">
            Autres amis (${offlineFriends.length})
          </div>
          ${offlineFriends.map(friend => `
            <div class="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 mb-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div class="relative">
                    <div class="text-3xl opacity-50">${friend.avatar || '👤'}</div>
                    ${friend.isOnline ? `
                      <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-gray-400 border-2 border-white rounded-full"></div>
                    ` : ''}
                  </div>
                  <div class="text-left">
                    <div class="font-medium text-gray-600">${friend.name}</div>
                    <div class="text-xs text-gray-400">
                      ${friend.isOnline ? '💤 Pas en partie' : '⚫ Hors ligne'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `
    }
    
    return html
  }

  private updateFriendsDisplay(): void {
    const friendsList = document.getElementById('friends-list')
    if (friendsList) {
      friendsList.innerHTML = this.renderFriendsList()
      this.setupFriendsEventListeners()
    }
  }

  private setupFriendsEventListeners(): void {
    const friendJoinButtons = document.querySelectorAll('.friend-join-btn')
    
    friendJoinButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        const btn = e.currentTarget as HTMLElement
        const friendId = btn.dataset.friendId
        const gameId = btn.dataset.gameId
        
        if (gameId) {
          this.joinFriendGame(gameId)
        }
      })
    })
  }

  private async joinFriendGame(gameId: string): Promise<void> {
    try {
      // Afficher un état de chargement
      const friendsList = document.getElementById('friends-list')
      if (friendsList) {
        friendsList.innerHTML = `
          <div class="text-center py-8">
            <div class="text-4xl mb-3 animate-bounce">🎮</div>
            <p class="text-gray-600 font-medium mb-2">Connexion à la partie...</p>
            <div class="loading-spinner mx-auto"></div>
          </div>
        `
      }
      
      // Simuler un délai pour l'UX
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Rejoindre la partie
      this.cleanup()
      this.onJoinSuccess(gameId)
      
    } catch (error) {
      console.error('Erreur lors de la connexion à la partie de l\'ami:', error)
      
      const friendsList = document.getElementById('friends-list')
      if (friendsList) {
        friendsList.innerHTML = `
          <div class="text-center py-8">
            <div class="text-4xl mb-3">❌</div>
            <p class="text-red-600 font-medium mb-2">Impossible de rejoindre la partie</p>
            <p class="text-sm text-gray-500 mb-4">La partie n'est peut-être plus disponible</p>
            <button 
              id="retry-friends-btn"
              class="btn-primary"
            >
              🔄 Réessayer
            </button>
          </div>
        `
        
        const retryBtn = document.getElementById('retry-friends-btn')
        if (retryBtn) {
          retryBtn.addEventListener('click', () => {
            this.loadFriendsList().then(() => this.updateFriendsDisplay())
          })
        }
      }
    }
  }

  private cleanup(): void {
    // Arrêter le scanner si actif
    if (this.isScanning) {
      this.stopQRScan()
    }
    
    // Se désabonner des mises à jour des amis
    if (this.friendsUnsubscribe) {
      this.friendsUnsubscribe()
      this.friendsUnsubscribe = null
    }
  }

  /**
   * Nettoyer les ressources lors de la destruction du composant
   */
  destroy(): void {
    this.cleanup()
  }
}

