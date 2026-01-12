import { GameFlowStep, GameState, GameAction, Player, GameSetup } from '@/types/gameFlow'
import { GAME_CONFIG } from '@/game/gameConfig'
import { AuthService } from './auth'
import { GameSessionService } from './gameSession'
import { ErrorHandler } from './errorHandler'

/**
 * Gestionnaire du flux de jeu simplifié
 * 
 * Gère le parcours utilisateur complet :
 * 1. Onboarding → 2. Auth → 3. Menu → 4. Setup → 5. Lobby → 6. Game → 7. Leaderboard
 */
export class GameFlowManager {
  private currentState: GameState
  private authService: AuthService
  private gameSessionService: GameSessionService
  private listeners: ((state: GameState) => void)[] = []

  constructor(authService: AuthService, gameSessionService: GameSessionService) {
    this.authService = authService
    this.gameSessionService = gameSessionService
    
    // État initial
    this.currentState = {
      currentStep: 'onboarding',
      gameId: '',
      hostId: '',
      players: {},
      setup: {
        maxPlayers: GAME_CONFIG.maxPlayers,
        gameMode: 'online',
        customSettings: {}
      },
      currentRound: {
        roundNumber: 1,
        isComplete: false,
        scores: {}
      },
      allRounds: [],
      isGameComplete: false
    }
  }

  /**
   * Obtenir l'état actuel
   */
  getState(): GameState {
    return { ...this.currentState }
  }

  /**
   * S'abonner aux changements d'état
   */
  subscribe(listener: (state: GameState) => void): () => void {
    this.listeners.push(listener)
    
    // Appeler immédiatement avec l'état actuel
    listener(this.currentState)
    
    return () => {
      const index = this.listeners.indexOf(listener)
      if (index > -1) {
        this.listeners.splice(index, 1)
      }
    }
  }

  /**
   * Notifier les listeners
   */
  private notify(): void {
    this.listeners.forEach(listener => listener(this.currentState))
  }

  /**
   * Traiter une action
   */
  async dispatch(action: GameAction): Promise<void> {
    console.log('🎮 Action:', action.type, action)
    
    try {
      switch (action.type) {
        case 'START_ONBOARDING':
          await this.handleStartOnboarding()
          break
          
        case 'COMPLETE_AUTH':
          await this.handleCompleteAuth(action.player)
          break
          
        case 'CREATE_GAME':
          await this.handleCreateGame(action.setup)
          break
          
        case 'JOIN_GAME':
          await this.handleJoinGame(action.gameId, action.player)
          break
          
        case 'START_ROUND':
          await this.handleStartRound()
          break
          
        case 'END_ROUND':
          await this.handleEndRound(action.scores)
          break
          
        case 'END_GAME':
          await this.handleEndGame()
          break
          
        case 'RESTART_GAME':
          await this.handleRestartGame()
          break
          
        default:
          console.warn('Action non reconnue:', action)
      }
    } catch (error) {
      console.error('Erreur lors du traitement de l\'action:', error)
      ErrorHandler.handleError(error as Error, `Erreur: ${action.type}`)
    }
  }

  /**
   * Démarrer l'onboarding
   */
  private async handleStartOnboarding(): Promise<void> {
    this.currentState.currentStep = 'onboarding'
    this.notify()
  }

  /**
   * Terminer l'authentification
   */
  private async handleCompleteAuth(player: Player): Promise<void> {
    this.currentState.currentStep = 'menu'
    this.currentState.players[player.id] = player
    this.notify()
  }

  /**
   * Créer une nouvelle partie
   */
  private async handleCreateGame(setup: GameSetup): Promise<void> {
    const currentUser = this.authService.getCurrentUser()
    if (!currentUser) throw new Error('Utilisateur non connecté')

    // Créer la session de jeu
    const gameSession = await this.gameSessionService.createGame(
      GAME_CONFIG.id,
      currentUser,
      GAME_CONFIG.minPlayers,
      setup.maxPlayers
    )

    // Mettre à jour l'état et initialiser les propriétés ATLC
    this.currentState.gameId = gameSession.id
    this.currentState.hostId = currentUser.uid
    this.currentState.setup = setup
    this.currentState.currentStep = 'setup'
    
    // Initialiser les propriétés spécifiques à "A Tous Les Coups"
    const atlcState = this.currentState as any
    atlcState.timerDuration = 30 // 30 secondes par défaut
    atlcState.availablePyramids = []
    atlcState.usedPyramids = []
    atlcState.allTurns = []
    atlcState.playerOrder = []
    
    // Initialiser les paramètres personnalisés avec les valeurs par défaut
    GAME_CONFIG.customSettings.forEach(setting => {
      if (!(setting.key in setup.customSettings)) {
        setup.customSettings[setting.key] = setting.default
      }
    })

    this.notify()
  }

  /**
   * Rejoindre une partie existante
   */
  private async handleJoinGame(gameId: string, player: Player): Promise<void> {
    // TODO: Implémenter la logique de jointure
    this.currentState.gameId = gameId
    this.currentState.players[player.id] = player
    this.currentState.currentStep = 'lobby'
    this.notify()
  }

  /**
   * Démarrer une manche
   */
  private async handleStartRound(): Promise<void> {
    if (this.currentState.currentStep === 'setup') {
      this.currentState.currentStep = 'lobby'
    } else {
      this.currentState.currentStep = 'game'
      
      // Initialiser la nouvelle manche
      this.currentState.currentRound = {
        roundNumber: this.currentState.allRounds.length + 1,
        isComplete: false,
        scores: {}
      }
      
      // Initialiser les scores de la manche
      Object.keys(this.currentState.players).forEach(playerId => {
        this.currentState.currentRound.scores[playerId] = 0
      })
    }
    
    this.notify()
  }

  /**
   * Terminer une manche
   */
  private async handleEndRound(scores: Record<string, number>): Promise<void> {
    // Mettre à jour les scores de la manche
    this.currentState.currentRound.scores = scores
    this.currentState.currentRound.isComplete = true
    
    // Déterminer le gagnant de la manche
    let maxScore = -1
    let winner = ''
    Object.entries(scores).forEach(([playerId, score]) => {
      if (score > maxScore) {
        maxScore = score
        winner = playerId
      }
    })
    this.currentState.currentRound.winner = winner

    // Ajouter la manche à l'historique
    this.currentState.allRounds.push({ ...this.currentState.currentRound })

    // Mettre à jour les scores totaux des joueurs
    Object.entries(scores).forEach(([playerId, score]) => {
      if (this.currentState.players[playerId]) {
        this.currentState.players[playerId].totalScore += score
        this.currentState.players[playerId].roundScores.push(score)
      }
    })

    // Vérifier si le jeu est terminé
    const isGameComplete = this.checkGameComplete()
    
    if (isGameComplete) {
      this.currentState.isGameComplete = true
      this.currentState.currentStep = 'game-end'
      
      // Créer le leaderboard final
      this.currentState.finalLeaderboard = Object.values(this.currentState.players)
        .sort((a, b) => b.totalScore - a.totalScore)
    } else {
      this.currentState.currentStep = 'round-end'
    }

    this.notify()
  }

  /**
   * Terminer le jeu
   */
  private async handleEndGame(): Promise<void> {
    this.currentState.currentStep = 'leaderboard'
    this.notify()
  }

  /**
   * Redémarrer le jeu
   */
  private async handleRestartGame(): Promise<void> {
    // Réinitialiser l'état pour une nouvelle partie
    const players = this.currentState.players
    
    // Réinitialiser les scores des joueurs
    Object.values(players).forEach(player => {
      player.totalScore = 0
      player.roundScores = []
      player.isReady = false
    })

    this.currentState = {
      ...this.currentState,
      currentStep: 'setup',
      currentRound: {
        roundNumber: 1,
        isComplete: false,
        scores: {}
      },
      allRounds: [],
      isGameComplete: false,
      finalLeaderboard: undefined,
      players
    }

    this.notify()
  }

  /**
   * Vérifier si le jeu est terminé
   */
  private checkGameComplete(): boolean {
    if (!GAME_CONFIG.hasRounds) {
      return true // Jeu sans manches = terminé après 1 round
    }

    if (GAME_CONFIG.maxRounds && this.currentState.allRounds.length >= GAME_CONFIG.maxRounds) {
      return true // Nombre maximum de manches atteint
    }

    // TODO: Ajouter d'autres conditions de fin (score maximum, etc.)
    
    return false
  }

  /**
   * Passer à l'étape suivante
   */
  async goToNextStep(): Promise<void> {
    const currentStep = this.currentState.currentStep
    
    switch (currentStep) {
      case 'onboarding':
        this.currentState.currentStep = 'auth'
        break
        
      case 'auth':
        this.currentState.currentStep = 'menu'
        break
        
      case 'menu':
        // L'utilisateur doit choisir créer/rejoindre
        break
        
      case 'setup':
        await this.dispatch({ type: 'START_ROUND' })
        break
        
      case 'lobby':
        await this.dispatch({ type: 'START_ROUND' })
        break
        
      case 'round-end':
        await this.dispatch({ type: 'START_ROUND' })
        break
        
      case 'game-end':
        await this.dispatch({ type: 'END_GAME' })
        break
        
      case 'leaderboard':
        // Fin du parcours
        break
    }
    
    this.notify()
  }

  /**
   * Obtenir le titre de l'étape actuelle
   */
  getCurrentStepTitle(): string {
    switch (this.currentState.currentStep) {
      case 'onboarding': return 'Bienvenue'
      case 'auth': return 'Connexion'
      case 'menu': return GAME_CONFIG.name
      case 'setup': return 'Configuration'
      case 'lobby': return 'En attente des joueurs'
      case 'game': return `Manche ${this.currentState.currentRound.roundNumber}`
      case 'round-end': return 'Fin de manche'
      case 'game-end': return 'Partie terminée'
      case 'leaderboard': return 'Classement final'
      default: return 'Jeu'
    }
  }
}


