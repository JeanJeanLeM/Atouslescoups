import { getFirebaseRealtimeDB } from './firebase'
import { ref, set, get, remove, push } from 'firebase/database'
import { ATLCGameState, Player, GameTurn } from '@/types/gameFlow'

/**
 * Contrôles spécifiques à l'hôte pour A Tous Les Coups
 * 
 * Permet à l'hôte de gérer la partie : démarrer, mettre en pause, 
 * exclure des joueurs, terminer la partie, etc.
 */
export class HostControls {
  private db = getFirebaseRealtimeDB()

  /**
   * Démarrer la partie (seulement l'hôte)
   */
  async startGame(gameId: string, hostId: string): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte
    if (gameData.hostId !== hostId) {
      throw new Error('Seul l\'hôte peut démarrer la partie')
    }
    
    // Vérifier le nombre minimum de joueurs
    const playerCount = Object.keys(gameData.players).length
    if (playerCount < 3) { // Minimum pour A Tous Les Coups
      throw new Error('Il faut au moins 3 joueurs pour commencer')
    }
    
    // Vérifier que tous les joueurs sont prêts
    const allReady = Object.values(gameData.players).every(player => 
      player.isReady || player.isHost
    )
    
    if (!allReady) {
      throw new Error('Tous les joueurs doivent être prêts')
    }
    
    // Démarrer la partie
    const updatedGameData: Partial<ATLCGameState> = {
      currentStep: 'game',
      playerOrder: this.generatePlayerOrder(Object.keys(gameData.players), hostId),
      // Le premier tour sera créé par le GameFlowManager
    }
    
    await set(gameRef, { ...gameData, ...updatedGameData })
  }

  /**
   * Exclure un joueur de la partie
   */
  async kickPlayer(gameId: string, hostId: string, playerIdToKick: string): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte
    if (gameData.hostId !== hostId) {
      throw new Error('Seul l\'hôte peut exclure des joueurs')
    }
    
    // Vérifier que le joueur à exclure n'est pas l'hôte
    if (playerIdToKick === hostId) {
      throw new Error('L\'hôte ne peut pas s\'exclure lui-même')
    }
    
    // Vérifier que le joueur existe
    if (!gameData.players[playerIdToKick]) {
      throw new Error('Joueur introuvable')
    }
    
    // Supprimer le joueur
    const updatedPlayers = { ...gameData.players }
    delete updatedPlayers[playerIdToKick]
    
    // Mettre à jour l'ordre des joueurs si nécessaire
    let updatedPlayerOrder = gameData.playerOrder
    if (updatedPlayerOrder) {
      updatedPlayerOrder = updatedPlayerOrder.filter(id => id !== playerIdToKick)
    }
    
    const updatedGameData: Partial<ATLCGameState> = {
      players: updatedPlayers,
      playerOrder: updatedPlayerOrder
    }
    
    await set(gameRef, { ...gameData, ...updatedGameData })
    
    // Log de l'action
    await this.logHostAction(gameId, hostId, 'kick_player', {
      kickedPlayerId: playerIdToKick,
      kickedPlayerName: gameData.players[playerIdToKick].name
    })
  }

  /**
   * Passer le tour d'un joueur inactif
   */
  async skipPlayerTurn(gameId: string, hostId: string, playerIdToSkip: string): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte
    if (gameData.hostId !== hostId) {
      throw new Error('Seul l\'hôte peut passer les tours')
    }
    
    // Vérifier qu'il y a un tour en cours
    if (!gameData.currentTurn || gameData.currentTurn.isComplete) {
      throw new Error('Aucun tour en cours')
    }
    
    // Vérifier que c'est bien le tour du joueur spécifié
    if (gameData.currentTurn.activePlayerId !== playerIdToSkip) {
      throw new Error('Ce n\'est pas le tour de ce joueur')
    }
    
    // Marquer le tour comme terminé avec des réponses par défaut
    const skippedTurn: GameTurn = {
      ...gameData.currentTurn,
      playerAnswers: {
        level1: 'A',
        level2: 'A', 
        level3: 'A',
        timeRemaining: 0
      },
      isComplete: true,
      results: {
        activePlayerId: playerIdToSkip,
        pyramidId: gameData.currentTurn.pyramidId,
        playerAnswers: {
          level1: 'A',
          level2: 'A',
          level3: 'A',
          timeRemaining: 0
        },
        allPredictions: Object.values(gameData.currentTurn.predictions),
        scores: {} // Sera calculé par le GameLogic
      }
    }
    
    const updatedGameData: Partial<ATLCGameState> = {
      currentTurn: skippedTurn,
      allTurns: [...gameData.allTurns, skippedTurn]
    }
    
    await set(gameRef, { ...gameData, ...updatedGameData })
    
    // Log de l'action
    await this.logHostAction(gameId, hostId, 'skip_turn', {
      skippedPlayerId: playerIdToSkip,
      skippedPlayerName: gameData.players[playerIdToSkip].name
    })
  }

  /**
   * Mettre la partie en pause
   */
  async pauseGame(gameId: string, hostId: string): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte
    if (gameData.hostId !== hostId) {
      throw new Error('Seul l\'hôte peut mettre en pause')
    }
    
    // Ajouter un flag de pause
    const updatedGameData: Partial<ATLCGameState> = {
      isPaused: true,
      pausedAt: Date.now()
    }
    
    await set(gameRef, { ...gameData, ...updatedGameData })
    
    await this.logHostAction(gameId, hostId, 'pause_game', {})
  }

  /**
   * Reprendre la partie
   */
  async resumeGame(gameId: string, hostId: string): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte
    if (gameData.hostId !== hostId) {
      throw new Error('Seul l\'hôte peut reprendre la partie')
    }
    
    // Supprimer le flag de pause
    const updatedGameData = { ...gameData }
    delete (updatedGameData as any).isPaused
    delete (updatedGameData as any).pausedAt
    
    await set(gameRef, updatedGameData)
    
    await this.logHostAction(gameId, hostId, 'resume_game', {})
  }

  /**
   * Terminer la partie prématurément
   */
  async endGameEarly(gameId: string, hostId: string): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte
    if (gameData.hostId !== hostId) {
      throw new Error('Seul l\'hôte peut terminer la partie')
    }
    
    // Marquer la partie comme terminée
    const updatedGameData: Partial<ATLCGameState> = {
      currentStep: 'game-end',
      isGameComplete: true,
      endedEarly: true,
      endedAt: Date.now()
    }
    
    await set(gameRef, { ...gameData, ...updatedGameData })
    
    await this.logHostAction(gameId, hostId, 'end_game_early', {})
  }

  /**
   * Changer les paramètres de la partie (avant qu'elle commence)
   */
  async updateGameSettings(
    gameId: string, 
    hostId: string, 
    newSettings: { timePerTurn?: number; maxPlayers?: number }
  ): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte
    if (gameData.hostId !== hostId) {
      throw new Error('Seul l\'hôte peut modifier les paramètres')
    }
    
    // Vérifier que la partie n'a pas encore commencé
    if (gameData.currentStep !== 'lobby' && gameData.currentStep !== 'setup') {
      throw new Error('Impossible de modifier les paramètres une fois la partie commencée')
    }
    
    // Mettre à jour les paramètres
    const updatedSetup = { ...gameData.setup }
    
    if (newSettings.timePerTurn !== undefined) {
      updatedSetup.customSettings = {
        ...updatedSetup.customSettings,
        timePerTurn: newSettings.timePerTurn
      }
    }
    
    if (newSettings.maxPlayers !== undefined) {
      updatedSetup.maxPlayers = newSettings.maxPlayers
    }
    
    const updatedGameData: Partial<ATLCGameState> = {
      setup: updatedSetup
    }
    
    await set(gameRef, { ...gameData, ...updatedGameData })
    
    await this.logHostAction(gameId, hostId, 'update_settings', newSettings)
  }

  /**
   * Transférer le rôle d'hôte à un autre joueur
   */
  async transferHost(gameId: string, currentHostId: string, newHostId: string): Promise<void> {
    const gameRef = ref(this.db, `games/${gameId}`)
    const snapshot = await get(gameRef)
    
    if (!snapshot.exists()) {
      throw new Error('Partie introuvable')
    }
    
    const gameData = snapshot.val() as ATLCGameState
    
    // Vérifier que l'utilisateur est bien l'hôte actuel
    if (gameData.hostId !== currentHostId) {
      throw new Error('Seul l\'hôte actuel peut transférer son rôle')
    }
    
    // Vérifier que le nouveau joueur existe
    if (!gameData.players[newHostId]) {
      throw new Error('Le nouveau joueur n\'existe pas')
    }
    
    // Mettre à jour les rôles
    const updatedPlayers = { ...gameData.players }
    updatedPlayers[currentHostId] = { ...updatedPlayers[currentHostId], isHost: false }
    updatedPlayers[newHostId] = { ...updatedPlayers[newHostId], isHost: true }
    
    const updatedGameData: Partial<ATLCGameState> = {
      hostId: newHostId,
      players: updatedPlayers
    }
    
    await set(gameRef, { ...gameData, ...updatedGameData })
    
    await this.logHostAction(gameId, currentHostId, 'transfer_host', {
      newHostId,
      newHostName: gameData.players[newHostId].name
    })
  }

  /**
   * Obtenir les logs des actions de l'hôte
   */
  async getHostActionLogs(gameId: string): Promise<any[]> {
    const logsRef = ref(this.db, `hostLogs/${gameId}`)
    const snapshot = await get(logsRef)
    
    if (!snapshot.exists()) {
      return []
    }
    
    const logs = snapshot.val()
    return Object.values(logs).sort((a: any, b: any) => b.timestamp - a.timestamp)
  }

  /**
   * Générer l'ordre des joueurs pour les tours
   */
  private generatePlayerOrder(playerIds: string[], hostId: string): string[] {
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
   * Logger une action de l'hôte
   */
  private async logHostAction(
    gameId: string, 
    hostId: string, 
    action: string, 
    details: any
  ): Promise<void> {
    const logEntry = {
      timestamp: Date.now(),
      hostId,
      action,
      details,
      gameId
    }
    
    const logsRef = push(ref(this.db, `hostLogs/${gameId}`))
    await set(logsRef, logEntry)
  }
}

// Instance singleton
export const hostControls = new HostControls()


