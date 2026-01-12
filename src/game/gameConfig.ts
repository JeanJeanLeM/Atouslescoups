import { SingleGameConfig } from '@/types/gameFlow'

/**
 * Configuration du jeu unique
 * 
 * INSTRUCTIONS: Modifiez cette configuration pour votre jeu spécifique
 */
export const GAME_CONFIG: SingleGameConfig = {
  id: 'a-tous-les-coups',
  name: 'A Tous Les Coups',
  description: 'Jeu de prédiction et de dilemmes',
  
  // Règles du jeu (affichées dans l'écran de lancement)
  rules: [
    'Répondez à 3 questions en pyramide en 30 secondes',
    'Devinez les réponses des autres joueurs',
    '1 point par bonne prédiction + 1 bonus pour un sans-faute',
    'Le joueur avec le plus de points remporte la partie'
  ],
  
  // Configuration des joueurs
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: 20, // en minutes
  
  // Système de manches
  hasRounds: true,
  maxRounds: 8, // Un tour par joueur
  
  // Paramètres personnalisables
  customSettings: [
    {
      key: 'timeLimit',
      label: 'Temps pour répondre aux dilemmes (secondes)',
      type: 'number',
      default: 30
    },
    {
      key: 'predictionTime',
      label: 'Temps pour faire ses prédictions (secondes)',
      type: 'number',
      default: 60
    },
    {
      key: 'showResults',
      label: 'Afficher les résultats après chaque tour',
      type: 'boolean',
      default: true
    }
  ]
}

/**
 * Thème visuel du jeu A Tous Les Coups
 */
export const GAME_THEME = {
  primaryColor: '#ff6b9d', // Rose fun
  secondaryColor: '#8b5cf6', // Violet
  accentColor: '#06b6d4', // Bleu cyan
  backgroundColor: '#FEF6EC', // Beige clair chaleureux
  textColor: '#1e293b',
  
  // Émojis et icônes spécifiques au jeu
  gameIcon: '🎯',
  winIcon: '🏆',
  roundIcon: '🔮',
  dilemmaIcon: '🤔',
  timerIcon: '⏱️',
  predictionIcon: '🔮',
  
  // Couleurs pour les différents niveaux de pyramide
  pyramidColors: {
    level1: '#ff6b9d', // Rose
    level2: '#8b5cf6', // Violet  
    level3: '#06b6d4'  // Bleu
  },
  
  // Sons (optionnel)
  sounds: {
    start: '/sounds/game-start.mp3',
    win: '/sounds/victory.mp3',
    roundEnd: '/sounds/round-end.mp3',
    timer: '/sounds/tick.mp3',
    correct: '/sounds/correct.mp3',
    wrong: '/sounds/wrong.mp3'
  }
}


