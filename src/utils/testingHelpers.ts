/**
 * Outils d'aide pour tester le système multijoueur
 * Permet de simuler des joueurs, états, et scénarios de test
 */

import { Player, GameState, ATLCGameState, GameTurn } from '@/types/gameFlow'

export class MultiplayerTestingHelpers {
  
  /**
   * Générer des joueurs de test avec des noms amusants
   */
  static generateTestPlayers(count: number = 4): Player[] {
    const names = [
      'Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 
      'Grace', 'Henry', 'Ivy', 'Jack', 'Kate', 'Leo'
    ]
    
    const avatars = ['😎', '🤓', '😊', '🥳', '😇', '🤪', '😋', '🤔', '🙃', '😁', '🥰', '🤗']
    
    return Array.from({ length: count }, (_, i) => ({
      id: `test-player-${i + 1}`,
      name: names[i % names.length],
      avatar: avatars[i % avatars.length],
      isReady: false,
      isHost: i === 0,
      totalScore: 0,
      roundScores: []
    }))
  }

  /**
   * Créer un état de jeu de test
   */
  static createTestGameState(playerCount: number = 4): ATLCGameState {
    const players = this.generateTestPlayers(playerCount)
    const playersMap: Record<string, Player> = {}
    const playerOrder = players.map(p => p.id)
    
    players.forEach(player => {
      playersMap[player.id] = player
    })

    return {
      currentStep: 'lobby',
      gameId: 'TEST-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      hostId: players[0].id,
      players: playersMap,
      setup: {
        maxPlayers: playerCount,
        gameMode: 'online',
        customSettings: {}
      },
      currentRound: {
        roundNumber: 1,
        isComplete: false,
        scores: {}
      },
      allRounds: [],
      isGameComplete: false,
      // Propriétés ATLC spécifiques
      timerDuration: 30,
      availablePyramids: ['pyramid_1', 'pyramid_2', 'pyramid_3', 'pyramid_4'],
      usedPyramids: [],
      allTurns: [],
      playerOrder,
      currentTurn: undefined
    }
  }

  /**
   * Simuler des réponses de joueurs pour tester le scoring
   */
  static generateTestAnswers(): Array<{
    playerId: string
    playerName: string
    answers: { level1: 'A' | 'B', level2: 'A' | 'B', level3: 'A' | 'B' }
    path: string
  }> {
    const scenarios = [
      { answers: { level1: 'A', level2: 'A', level3: 'A' }, path: 'A→A→A' },
      { answers: { level1: 'A', level2: 'B', level3: 'B' }, path: 'A→B→B (partagée)' },
      { answers: { level1: 'B', level2: 'A', level3: 'B' }, path: 'B→A→B (partagée)' },
      { answers: { level1: 'B', level2: 'B', level3: 'A' }, path: 'B→B→A' }
    ]

    const players = this.generateTestPlayers(4)
    
    return players.map((player, i) => ({
      playerId: player.id,
      playerName: player.name,
      answers: scenarios[i % scenarios.length].answers,
      path: scenarios[i % scenarios.length].path
    }))
  }

  /**
   * Générer des prédictions de test pour tester le scoring
   */
  static generateTestPredictions(targetPlayerId: string): Array<{
    predictorId: string
    predictorName: string
    predictions: { level1: 'A' | 'B', level2: 'A' | 'B', level3: 'A' | 'B' }
    expectedScore: number
    path: string
  }> {
    const players = this.generateTestPlayers(4).filter(p => p.id !== targetPlayerId)
    
    const predictionScenarios = [
      { predictions: { level1: 'A', level2: 'A', level3: 'A' }, expectedScore: 3, path: 'A→A→A (parfait)' },
      { predictions: { level1: 'A', level2: 'B', level3: 'A' }, expectedScore: 1, path: 'A→B→A (partiel)' },
      { predictions: { level1: 'B', level2: 'A', level3: 'B' }, expectedScore: 1, path: 'B→A→B (question partagée)' },
      { predictions: { level1: 'B', level2: 'B', level3: 'B' }, expectedScore: 0, path: 'B→B→B (raté)' }
    ]

    return players.map((player, i) => ({
      predictorId: player.id,
      predictorName: player.name,
      predictions: predictionScenarios[i % predictionScenarios.length].predictions,
      expectedScore: predictionScenarios[i % predictionScenarios.length].expectedScore,
      path: predictionScenarios[i % predictionScenarios.length].path
    }))
  }

  /**
   * Logger avancé pour débugger les états de jeu
   */
  static logGameState(gameState: ATLCGameState, title: string = 'Game State') {
    console.group(`🎮 ${title}`)
    console.log('📊 État général:', {
      step: gameState.currentStep,
      gameId: gameState.gameId,
      round: gameState.currentRound?.roundNumber,
      isComplete: gameState.isGameComplete
    })
    
    console.log('👥 Joueurs:', Object.values(gameState.players).map(p => ({
      name: p.name,
      isReady: p.isReady,
      totalScore: p.totalScore,
      isHost: p.isHost
    })))

    if (gameState.currentTurn) {
      console.log('🎯 Tour actuel:', {
        activePlayer: gameState.players[gameState.currentTurn.activePlayerId]?.name,
        level: gameState.currentTurn.currentLevel,
        timeRemaining: gameState.currentTurn.timeRemaining,
        answers: gameState.currentTurn.playerAnswers,
        predictions: Object.keys(gameState.currentTurn.predictions).length + ' prédictions'
      })
    }

    console.log('🏆 Scores:', gameState.allRounds.map(round => ({
      round: round.roundNumber,
      winner: gameState.players[round.winner || '']?.name,
      scores: round.scores
    })))
    
    console.groupEnd()
  }

  /**
   * Simulateur de latence réseau pour tester la robustesse
   */
  static async simulateNetworkDelay(min: number = 100, max: number = 500): Promise<void> {
    const delay = Math.random() * (max - min) + min
    await new Promise(resolve => setTimeout(resolve, delay))
  }

  /**
   * Générer des événements de test pour simuler des actions joueurs
   */
  static generateTestEvents(gameState: ATLCGameState) {
    const events = []
    const players = Object.values(gameState.players)

    // Événements de connexion/déconnexion
    events.push({
      type: 'player_ready',
      playerId: players[Math.floor(Math.random() * players.length)].id,
      delay: Math.random() * 2000
    })

    // Événements de réponse
    if (gameState.currentTurn) {
      events.push({
        type: 'player_answer',
        playerId: gameState.currentTurn.activePlayerId,
        answer: Math.random() > 0.5 ? 'A' : 'B',
        delay: Math.random() * 10000
      })

      // Événements de prédictions
      players.filter(p => p.id !== gameState.currentTurn!.activePlayerId).forEach(player => {
        events.push({
          type: 'player_prediction',
          playerId: player.id,
          predictions: {
            level1: Math.random() > 0.5 ? 'A' : 'B',
            level2: Math.random() > 0.5 ? 'A' : 'B',
            level3: Math.random() > 0.5 ? 'A' : 'B'
          },
          delay: Math.random() * 15000
        })
      })
    }

    return events.sort((a, b) => a.delay - b.delay)
  }

  /**
   * Vérifier la cohérence d'un état de jeu
   */
  static validateGameState(gameState: ATLCGameState): {
    isValid: boolean
    errors: string[]
    warnings: string[]
  } {
    const errors: string[] = []
    const warnings: string[] = []

    // Vérifications de base
    if (!gameState.gameId) errors.push('Game ID manquant')
    if (!gameState.hostId) errors.push('Host ID manquant')
    if (Object.keys(gameState.players).length === 0) errors.push('Aucun joueur')

    // Vérifier que l'host existe
    if (!gameState.players[gameState.hostId]) {
      errors.push('Host introuvable dans la liste des joueurs')
    }

    // Vérifier le tour actuel
    if (gameState.currentTurn) {
      if (!gameState.players[gameState.currentTurn.activePlayerId]) {
        errors.push('Joueur actif du tour introuvable')
      }
      
      if (gameState.currentTurn.currentLevel < 1 || gameState.currentTurn.currentLevel > 3) {
        errors.push('Niveau de question invalide')
      }

      if (gameState.currentTurn.timeRemaining < 0) {
        warnings.push('Temps négatif détecté')
      }
    }

    // Vérifier les scores
    gameState.allRounds.forEach((round, i) => {
      if (round.roundNumber !== i + 1) {
        errors.push(`Numérotation des rounds incorrecte (round ${i + 1})`)
      }
    })

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    }
  }
}
