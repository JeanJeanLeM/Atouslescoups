/**
 * Types pour le nouveau parcours utilisateur simplifié
 */

// Étapes du parcours utilisateur
export type GameFlowStep = 
  | 'onboarding'     // 1. Vidéo d'initialisation
  | 'auth'           // 2. Connexion compte
  | 'menu'           // 3. Lancer/Rejoindre partie
  | 'setup'          // 4. Configuration de partie
  | 'lobby'          // 5. Attente joueurs avec QR
  | 'game'           // 6. Phase de jeu - Tour actuel
  | 'predictions'    // 7. Phase de prédictions
  | 'results'        // 8. Affichage des résultats
  | 'round-end'      // 9. Fin de manche
  | 'game-end'       // 10. Fin de partie
  | 'leaderboard'    // 11. Classement final

// Configuration de partie
export interface GameSetup {
  maxPlayers: number
  gameMode: 'local' | 'online'  // Local = 1 téléphone, Online = multi-appareils
  customSettings: Record<string, any>  // Paramètres spécifiques au jeu
}

// État d'une manche
export interface GameRound {
  roundNumber: number
  isComplete: boolean
  scores: Record<string, number>
  winner?: string
}

// État global du jeu
export interface GameState {
  currentStep: GameFlowStep
  gameId: string
  hostId: string
  players: Record<string, Player>
  setup: GameSetup
  currentRound: GameRound
  allRounds: GameRound[]
  isGameComplete: boolean
  finalLeaderboard?: Player[]
}

// Joueur étendu pour A Tous Les Coups
export interface Player {
  id: string
  name: string
  avatar?: string
  isHost: boolean
  isReady: boolean
  isConnected: boolean
  totalScore: number
  roundScores: number[]
  // Spécifique à A Tous Les Coups
  isCurrentPlayer?: boolean  // Est-ce le joueur qui répond actuellement ?
  hasSubmittedPredictions?: boolean  // A-t-il soumis ses prédictions ?
  currentPredictions?: PlayerPredictions  // Ses prédictions actuelles
}

// Actions du jeu étendues pour A Tous Les Coups
export type GameAction = 
  | { type: 'START_ONBOARDING' }
  | { type: 'COMPLETE_AUTH'; player: Player }
  | { type: 'CREATE_GAME'; setup: GameSetup }
  | { type: 'JOIN_GAME'; gameId: string; player: Player }
  | { type: 'START_ROUND' }
  | { type: 'END_ROUND'; scores: Record<string, number> }
  | { type: 'END_GAME' }
  | { type: 'RESTART_GAME' }
  // Actions spécifiques A Tous Les Coups
  | { type: 'START_PLAYER_TURN'; playerId: string; pyramid: DilemmasPyramid }
  | { type: 'SUBMIT_ANSWER'; playerId: string; questionId: string; answer: 'A' | 'B' }
  | { type: 'SUBMIT_PREDICTIONS'; playerId: string; predictions: PlayerPredictions }
  | { type: 'END_PLAYER_TURN'; results: TurnResults }
  | { type: 'SKIP_PLAYER'; playerId: string }
  | { type: 'KICK_PLAYER'; playerId: string }

// Configuration du jeu (remplace l'ancien GameConfig)
export interface SingleGameConfig {
  id: string
  name: string
  description: string
  rules: string[]
  minPlayers: number
  maxPlayers: number
  estimatedDuration: number
  hasRounds: boolean
  maxRounds?: number
  customSettings: Array<{
    key: string
    label: string
    type: 'number' | 'boolean' | 'select'
    options?: string[]
    default: any
  }>
}

// ========== TYPES SPÉCIFIQUES À "A TOUS LES COUPS" ==========

// Option de réponse pour un dilemme
export interface DilemmaOption {
  text: string
  emoji: string
}

// Question d'un niveau dans la pyramide
export interface DilemmaQuestion {
  id: string
  text: string
  optionA: DilemmaOption
  optionB: DilemmaOption
}

// Structure complète d'une pyramide de dilemmes avec dépendances
export interface DilemmasPyramid {
  id: string
  theme: string
  difficulty: 'facile' | 'moyen' | 'difficile'
  questions: {
    level1: DilemmaQuestion
    level2: {
      q1a: DilemmaQuestion      // Si choix A au niveau 1
      q1b: DilemmaQuestion      // Si choix B au niveau 1
    }
    level3: {
      q1aa: DilemmaQuestion     // Si A → A
      q1ab_q1ba: DilemmaQuestion // Si A → B OU B → A (question partagée)
      q1bb: DilemmaQuestion     // Si B → B
    }
  }
}

// Réponses d'un joueur à une pyramide
export interface PlayerAnswers {
  level1: 'A' | 'B'
  level2: 'A' | 'B'
  level3: 'A' | 'B'
  timeRemaining: number  // Temps restant quand terminé
}

// Prédictions d'un joueur sur les réponses d'un autre
export interface PlayerPredictions {
  targetPlayerId: string  // ID du joueur dont on prédit les réponses
  predictions: {
    level1: 'A' | 'B'
    level2: 'A' | 'B'
    level3: 'A' | 'B'
  }
  confidence?: number  // Niveau de confiance (1-5)
}

// Résultats d'un tour de jeu
export interface TurnResults {
  activePlayerId: string
  pyramidId: string
  playerAnswers: PlayerAnswers
  allPredictions: PlayerPredictions[]
  scores: {
    [playerId: string]: {
      correctPredictions: number  // Nombre de bonnes prédictions (0-3)
      bonusPoints: number        // Points bonus (0 ou 1)
      totalPoints: number        // Total pour ce tour (0-4)
    }
  }
}

// État d'un tour spécifique
export interface GameTurn {
  turnNumber: number
  activePlayerId: string
  pyramidId: string
  currentLevel: 1 | 2 | 3
  timeRemaining: number
  playerAnswers?: PlayerAnswers
  predictions: Record<string, PlayerPredictions>  // Prédictions par joueur
  results?: TurnResults
  isComplete: boolean
}

// État étendu du jeu pour A Tous Les Coups
export interface ATLCGameState extends GameState {
  // Données spécifiques au jeu
  availablePyramids: string[]  // IDs des pyramides disponibles
  usedPyramids: string[]      // IDs des pyramides déjà utilisées
  currentTurn?: GameTurn      // Tour actuel en cours
  allTurns: GameTurn[]        // Historique de tous les tours
  playerOrder: string[]       // Ordre des joueurs pour les tours
  
  // Configuration du timer
  timerDuration: number       // Durée du timer en secondes
  timerStartTime?: number     // Timestamp de début du timer
  
  // États optionnels pour les contrôles hôte
  isPaused?: boolean
  pausedAt?: number
  endedEarly?: boolean
  endedAt?: number
}


