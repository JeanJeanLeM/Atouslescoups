import { 
  DilemmasPyramid, 
  PlayerAnswers, 
  PlayerPredictions, 
  TurnResults, 
  GameTurn,
  ATLCGameState 
} from '@/types/gameFlow'
import dilemmasData from '@/data/dilemmes.json'

/**
 * Gestionnaire de la logique principale du jeu "A Tous Les Coups"
 * 
 * Gère les pyramides de dilemmes, les prédictions, et le calcul des scores
 */
export class ATLCGameLogic {
  private pyramids: DilemmasPyramid[]

  constructor() {
    this.pyramids = dilemmasData.pyramids as DilemmasPyramid[]
  }

  /**
   * Obtenir une pyramide aléatoire non utilisée
   */
  getRandomPyramid(usedPyramidIds: string[]): DilemmasPyramid | null {
    const availablePyramids = this.pyramids.filter(
      pyramid => !usedPyramidIds.includes(pyramid.id)
    )
    
    if (availablePyramids.length === 0) {
      return null // Plus de pyramides disponibles
    }
    
    const randomIndex = Math.floor(Math.random() * availablePyramids.length)
    return availablePyramids[randomIndex]
  }

  /**
   * Obtenir une pyramide par son ID
   */
  getPyramidById(pyramidId: string): DilemmasPyramid | null {
    return this.pyramids.find(p => p.id === pyramidId) || null
  }

  /**
   * Naviguer dans la pyramide selon les réponses (structure dépendante)
   */
  getNextQuestion(
    pyramid: DilemmasPyramid, 
    currentLevel: 1 | 2 | 3, 
    previousAnswers: Partial<PlayerAnswers>,
    playerName?: string
  ): { questionId: string; question: any; path?: string } | null {
    
    let question: any
    let questionId: string
    let path: string = ''
    
    switch (currentLevel) {
      case 1:
        question = pyramid.questions.level1
        questionId = 'q1'
        path = 'START'
        break
        
      case 2:
        if (!previousAnswers.level1) return null
        
        const level2Key = previousAnswers.level1 === 'A' ? 'q1a' : 'q1b'
        question = pyramid.questions.level2[level2Key]
        questionId = level2Key
        path = `${previousAnswers.level1}`
        break
        
      case 3:
        if (!previousAnswers.level1 || !previousAnswers.level2) return null
        
        // Déterminer quelle question de niveau 3 selon le chemin EXACT
        let level3Key: string
        
        if (previousAnswers.level1 === 'A' && previousAnswers.level2 === 'A') {
          level3Key = 'q1aa'  // Chemin A → A
          path = 'A→A'
        } else if (previousAnswers.level1 === 'A' && previousAnswers.level2 === 'B') {
          level3Key = 'q1ab_q1ba'  // Chemin A → B (question partagée)
          path = 'A→B'
        } else if (previousAnswers.level1 === 'B' && previousAnswers.level2 === 'A') {
          level3Key = 'q1ab_q1ba'  // Chemin B → A (question partagée)
          path = 'B→A'
        } else {
          level3Key = 'q1bb'  // Chemin B → B
          path = 'B→B'
        }
        
        question = pyramid.questions.level3[level3Key as keyof typeof pyramid.questions.level3]
        questionId = level3Key
        break
        
      default:
        return null
    }
    
    // Personnaliser la question avec le nom du joueur si fourni
    if (playerName && question?.text?.includes('{PLAYER_NAME}')) {
      question = {
        ...question,
        text: question.text.replace('{PLAYER_NAME}', playerName)
      }
    }
    
    return {
      questionId,
      question,
      path
    }
  }

  /**
   * Valider les prédictions d'un joueur (avec structure pyramide)
   */
  validatePredictions(
    predictions: PlayerPredictions,
    actualAnswers: PlayerAnswers
  ): { correctCount: number; details: Record<string, boolean> } {
    const details = {
      level1: false,
      level2: false, 
      level3: false
    }
    
    // Niveau 1 : Simple comparaison
    details.level1 = predictions.predictions.level1 === actualAnswers.level1
    
    // Niveau 2 : Ne peut être correct que si niveau 1 est correct
    // (car sinon le joueur voit une question différente)
    if (details.level1) {
      details.level2 = predictions.predictions.level2 === actualAnswers.level2
    }
    
    // Niveau 3 : Ne peut être correct que si niveaux 1 ET 2 sont corrects
    // (car le chemin doit être identique pour voir la même question)
    if (details.level1 && details.level2) {
      details.level3 = predictions.predictions.level3 === actualAnswers.level3
    } else {
      // Exception : pour la question partagée q1ab_q1ba
      // Si les chemins sont A→B et B→A, ils voient la même question niveau 3
      const actualPath = `${actualAnswers.level1}→${actualAnswers.level2}`
      const predictedPath = `${predictions.predictions.level1}→${predictions.predictions.level2}`
      
      const sharedPaths = ['A→B', 'B→A']
      if (sharedPaths.includes(actualPath) && sharedPaths.includes(predictedPath)) {
        details.level3 = predictions.predictions.level3 === actualAnswers.level3
      }
    }
    
    const correctCount = Object.values(details).filter(Boolean).length
    
    return { correctCount, details }
  }

  /**
   * Calculer les scores d'un tour
   */
  calculateTurnScores(
    playerAnswers: PlayerAnswers,
    allPredictions: PlayerPredictions[]
  ): TurnResults['scores'] {
    const scores: TurnResults['scores'] = {}
    
    allPredictions.forEach(prediction => {
      const validation = this.validatePredictions(prediction, playerAnswers)
      const correctPredictions = validation.correctCount
      
      // 1 point par bonne prédiction
      let totalPoints = correctPredictions
      
      // Bonus de 1 point si toutes les prédictions sont correctes
      const bonusPoints = correctPredictions === 3 ? 1 : 0
      totalPoints += bonusPoints
      
      scores[prediction.targetPlayerId] = {
        correctPredictions,
        bonusPoints,
        totalPoints
      }
    })
    
    return scores
  }

  /**
   * Créer un nouveau tour de jeu
   */
  createNewTurn(
    turnNumber: number,
    activePlayerId: string,
    pyramid: DilemmasPyramid,
    timerDuration: number
  ): GameTurn {
    return {
      turnNumber,
      activePlayerId,
      pyramidId: pyramid.id,
      currentLevel: 1,
      timeRemaining: timerDuration,
      predictions: {},
      isComplete: false
    }
  }

  /**
   * Traiter la réponse d'un joueur
   */
  processPlayerAnswer(
    turn: GameTurn,
    answer: 'A' | 'B',
    pyramid: DilemmasPyramid
  ): GameTurn {
    const updatedTurn = { ...turn }
    
    if (!updatedTurn.playerAnswers) {
      updatedTurn.playerAnswers = {
        level1: answer,
        level2: 'A', // Sera mis à jour
        level3: 'A', // Sera mis à jour
        timeRemaining: updatedTurn.timeRemaining
      }
    }
    
    // Mettre à jour la réponse selon le niveau actuel
    switch (updatedTurn.currentLevel) {
      case 1:
        updatedTurn.playerAnswers.level1 = answer
        updatedTurn.currentLevel = 2
        break
      case 2:
        updatedTurn.playerAnswers.level2 = answer
        updatedTurn.currentLevel = 3
        break
      case 3:
        updatedTurn.playerAnswers.level3 = answer
        updatedTurn.playerAnswers.timeRemaining = updatedTurn.timeRemaining
        // Le tour est terminé pour le joueur actif
        break
    }
    
    return updatedTurn
  }

  /**
   * Finaliser un tour avec les résultats
   */
  finalizeTurn(
    turn: GameTurn,
    playerAnswers: PlayerAnswers,
    allPredictions: PlayerPredictions[]
  ): GameTurn {
    const scores = this.calculateTurnScores(playerAnswers, allPredictions)
    
    const results: TurnResults = {
      activePlayerId: turn.activePlayerId,
      pyramidId: turn.pyramidId,
      playerAnswers,
      allPredictions,
      scores
    }
    
    return {
      ...turn,
      playerAnswers,
      results,
      isComplete: true
    }
  }

  /**
   * Déterminer l'ordre des joueurs pour les tours
   */
  generatePlayerOrder(playerIds: string[], hostId: string): string[] {
    // L'hôte commence, puis ordre aléatoire pour les autres
    const otherPlayers = playerIds.filter(id => id !== hostId)
    
    // Mélanger les autres joueurs
    for (let i = otherPlayers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[otherPlayers[i], otherPlayers[j]] = [otherPlayers[j], otherPlayers[i]]
    }
    
    return [hostId, ...otherPlayers]
  }

  /**
   * Vérifier si le jeu est terminé
   */
  isGameComplete(gameState: ATLCGameState): boolean {
    // Le jeu est terminé quand tous les joueurs ont joué
    const totalPlayers = Object.keys(gameState.players).length
    return gameState.allTurns.filter(turn => turn.isComplete).length >= totalPlayers
  }

  /**
   * Calculer le classement final
   */
  calculateFinalLeaderboard(gameState: ATLCGameState) {
    const playerScores: Record<string, number> = {}
    
    // Initialiser les scores
    Object.keys(gameState.players).forEach(playerId => {
      playerScores[playerId] = 0
    })
    
    // Additionner les scores de tous les tours
    gameState.allTurns.forEach(turn => {
      if (turn.results) {
        Object.entries(turn.results.scores).forEach(([playerId, scoreData]) => {
          playerScores[playerId] = (playerScores[playerId] || 0) + scoreData.totalPoints
        })
      }
    })
    
    // Créer le leaderboard trié
    const leaderboard = Object.entries(playerScores)
      .map(([playerId, totalScore]) => ({
        ...gameState.players[playerId],
        totalScore
      }))
      .sort((a, b) => b.totalScore - a.totalScore)
    
    return leaderboard
  }

  /**
   * Obtenir les statistiques d'un joueur
   */
  getPlayerStats(playerId: string, gameState: ATLCGameState) {
    let totalCorrectPredictions = 0
    let totalPredictions = 0
    let bonusRounds = 0
    
    gameState.allTurns.forEach(turn => {
      if (turn.results && turn.results.scores[playerId]) {
        const scoreData = turn.results.scores[playerId]
        totalCorrectPredictions += scoreData.correctPredictions
        totalPredictions += 3 // 3 prédictions par tour
        if (scoreData.bonusPoints > 0) bonusRounds++
      }
    })
    
    const accuracy = totalPredictions > 0 ? (totalCorrectPredictions / totalPredictions) * 100 : 0
    
    return {
      totalCorrectPredictions,
      totalPredictions,
      accuracy: Math.round(accuracy),
      bonusRounds,
      totalScore: gameState.players[playerId]?.totalScore || 0
    }
  }
}

// Instance singleton
export const gameLogic = new ATLCGameLogic()
