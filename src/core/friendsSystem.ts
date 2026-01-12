import { getFirebaseRealtimeDB, getFirebaseAuth } from './firebase'
import { ref, push, set, get, onValue, off, remove, query, orderByChild, equalTo } from 'firebase/database'
import { User } from 'firebase/auth'

/**
 * Système d'amis optionnel pour A Tous Les Coups
 * 
 * Permet aux utilisateurs de créer des comptes, ajouter des amis,
 * et rejoindre directement les parties de leurs amis
 */

export interface Friend {
  id: string
  name: string
  avatar?: string
  isOnline: boolean
  currentGameId?: string
  lastSeen: number
}

export interface FriendRequest {
  id: string
  fromUserId: string
  fromUserName: string
  toUserId: string
  timestamp: number
  status: 'pending' | 'accepted' | 'declined'
}

export interface UserProfile {
  id: string
  name: string
  avatar?: string
  isOnline: boolean
  currentGameId?: string
  lastSeen: number
  friendsCount: number
  gamesPlayed: number
  totalScore: number
}

export class FriendsSystem {
  private db?: Database
  private auth?: Auth
  private currentUser: User | null = null
  private friendsListeners: Array<() => void> = []

  constructor() {
    // Initialisation paresseuse de Firebase
    this.initializeFirebase()
  }

  private initializeFirebase(): void {
    try {
      this.db = getFirebaseRealtimeDB()
      this.auth = getFirebaseAuth()
      
      this.auth.onAuthStateChanged((user) => {
        this.currentUser = user
        if (user) {
          this.updateOnlineStatus(true)
          this.setupPresenceSystem()
        }
      })
    } catch (error) {
      console.warn('⚠️ Firebase pas encore initialisé, réessai plus tard...')
      // Réessayer dans 100ms
      setTimeout(() => this.initializeFirebase(), 100)
    }
  }

  private getDatabase(): Database {
    if (!this.db) {
      throw new Error('Firebase Realtime Database n\'est pas encore initialisé')
    }
    return this.db
  }

  private getAuth(): Auth {
    if (!this.auth) {
      throw new Error('Firebase Auth n\'est pas encore initialisé')
    }
    return this.auth
  }

  /**
   * Créer ou mettre à jour le profil utilisateur
   */
  async createOrUpdateProfile(name: string, avatar?: string): Promise<UserProfile> {
    if (!this.currentUser) {
      throw new Error('Utilisateur non connecté')
    }

    const userProfile: UserProfile = {
      id: this.currentUser.uid,
      name,
      avatar,
      isOnline: true,
      lastSeen: Date.now(),
      friendsCount: 0,
      gamesPlayed: 0,
      totalScore: 0
    }

    // Récupérer les données existantes pour préserver les stats
    const existingProfileRef = ref(this.getDatabase(), `users/${this.currentUser.uid}`)
    const existingSnapshot = await get(existingProfileRef)
    
    if (existingSnapshot.exists()) {
      const existingData = existingSnapshot.val()
      userProfile.friendsCount = existingData.friendsCount || 0
      userProfile.gamesPlayed = existingData.gamesPlayed || 0
      userProfile.totalScore = existingData.totalScore || 0
    }

    await set(existingProfileRef, userProfile)
    return userProfile
  }

  /**
   * Obtenir le profil d'un utilisateur
   */
  async getUserProfile(userId?: string): Promise<UserProfile | null> {
    const targetUserId = userId || this.currentUser?.uid
    if (!targetUserId) return null

    const profileRef = ref(this.getDatabase(), `users/${targetUserId}`)
    const snapshot = await get(profileRef)
    
    return snapshot.exists() ? snapshot.val() : null
  }

  /**
   * Rechercher des utilisateurs par nom
   */
  async searchUsers(searchTerm: string): Promise<UserProfile[]> {
    if (searchTerm.length < 2) return []

    const usersRef = ref(this.getDatabase(), 'users')
    const snapshot = await get(usersRef)
    
    if (!snapshot.exists()) return []

    const users = snapshot.val()
    const results: UserProfile[] = []
    
    Object.values(users).forEach((user: any) => {
      if (user.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
          user.id !== this.currentUser?.uid) {
        results.push(user)
      }
    })
    
    return results.slice(0, 10) // Limiter à 10 résultats
  }

  /**
   * Envoyer une demande d'ami
   */
  async sendFriendRequest(toUserId: string): Promise<void> {
    if (!this.currentUser) {
      throw new Error('Utilisateur non connecté')
    }

    // Vérifier que l'utilisateur existe
    const targetProfile = await this.getUserProfile(toUserId)
    if (!targetProfile) {
      throw new Error('Utilisateur introuvable')
    }

    // Vérifier qu'ils ne sont pas déjà amis
    const isAlreadyFriend = await this.areUsersFriends(this.currentUser.uid, toUserId)
    if (isAlreadyFriend) {
      throw new Error('Vous êtes déjà amis')
    }

    // Créer la demande d'ami
    const friendRequest: FriendRequest = {
      id: '', // Sera généré par push
      fromUserId: this.currentUser.uid,
      fromUserName: (await this.getUserProfile())?.name || 'Utilisateur',
      toUserId,
      timestamp: Date.now(),
      status: 'pending'
    }

    const requestRef = push(ref(this.getDatabase(), 'friendRequests'))
    friendRequest.id = requestRef.key!
    await set(requestRef, friendRequest)
  }

  /**
   * Accepter une demande d'ami
   */
  async acceptFriendRequest(requestId: string): Promise<void> {
    if (!this.currentUser) {
      throw new Error('Utilisateur non connecté')
    }

    const requestRef = ref(this.getDatabase(), `friendRequests/${requestId}`)
    const snapshot = await get(requestRef)
    
    if (!snapshot.exists()) {
      throw new Error('Demande d\'ami introuvable')
    }

    const request: FriendRequest = snapshot.val()
    
    if (request.toUserId !== this.currentUser.uid) {
      throw new Error('Vous n\'êtes pas autorisé à accepter cette demande')
    }

    // Ajouter chacun dans la liste d'amis de l'autre
    const friend1Ref = ref(this.getDatabase(), `friends/${request.fromUserId}/${request.toUserId}`)
    const friend2Ref = ref(this.getDatabase(), `friends/${request.toUserId}/${request.fromUserId}`)
    
    const timestamp = Date.now()
    
    await Promise.all([
      set(friend1Ref, { addedAt: timestamp }),
      set(friend2Ref, { addedAt: timestamp }),
      set(requestRef, { ...request, status: 'accepted' })
    ])

    // Mettre à jour le compteur d'amis
    await this.updateFriendsCount(request.fromUserId)
    await this.updateFriendsCount(request.toUserId)
  }

  /**
   * Refuser une demande d'ami
   */
  async declineFriendRequest(requestId: string): Promise<void> {
    if (!this.currentUser) {
      throw new Error('Utilisateur non connecté')
    }

    const requestRef = ref(this.getDatabase(), `friendRequests/${requestId}`)
    const snapshot = await get(requestRef)
    
    if (!snapshot.exists()) {
      throw new Error('Demande d\'ami introuvable')
    }

    const request: FriendRequest = snapshot.val()
    
    if (request.toUserId !== this.currentUser.uid) {
      throw new Error('Vous n\'êtes pas autorisé à refuser cette demande')
    }

    await set(requestRef, { ...request, status: 'declined' })
  }

  /**
   * Obtenir la liste des amis
   */
  async getFriendsList(): Promise<Friend[]> {
    if (!this.currentUser) return []

    const friendsRef = ref(this.getDatabase(), `friends/${this.currentUser.uid}`)
    const snapshot = await get(friendsRef)
    
    if (!snapshot.exists()) return []

    const friendIds = Object.keys(snapshot.val())
    const friends: Friend[] = []
    
    for (const friendId of friendIds) {
      const profile = await this.getUserProfile(friendId)
      if (profile) {
        friends.push({
          id: profile.id,
          name: profile.name,
          avatar: profile.avatar,
          isOnline: profile.isOnline,
          currentGameId: profile.currentGameId,
          lastSeen: profile.lastSeen
        })
      }
    }
    
    return friends.sort((a, b) => {
      // Trier par statut en ligne, puis par dernière connexion
      if (a.isOnline && !b.isOnline) return -1
      if (!a.isOnline && b.isOnline) return 1
      return b.lastSeen - a.lastSeen
    })
  }

  /**
   * Obtenir les demandes d'ami en attente
   */
  async getPendingFriendRequests(): Promise<FriendRequest[]> {
    if (!this.currentUser) return []

    const requestsRef = query(
      ref(this.getDatabase(), 'friendRequests'),
      orderByChild('toUserId'),
      equalTo(this.currentUser.uid)
    )
    
    const snapshot = await get(requestsRef)
    
    if (!snapshot.exists()) return []

    const requests: FriendRequest[] = []
    snapshot.forEach((child) => {
      const request = child.val()
      if (request.status === 'pending') {
        requests.push(request)
      }
    })
    
    return requests.sort((a, b) => b.timestamp - a.timestamp)
  }

  /**
   * Supprimer un ami
   */
  async removeFriend(friendId: string): Promise<void> {
    if (!this.currentUser) {
      throw new Error('Utilisateur non connecté')
    }

    const friend1Ref = ref(this.getDatabase(), `friends/${this.currentUser.uid}/${friendId}`)
    const friend2Ref = ref(this.getDatabase(), `friends/${friendId}/${this.currentUser.uid}`)
    
    await Promise.all([
      remove(friend1Ref),
      remove(friend2Ref)
    ])

    // Mettre à jour le compteur d'amis
    await this.updateFriendsCount(this.currentUser.uid)
    await this.updateFriendsCount(friendId)
  }

  /**
   * Inviter un ami à rejoindre une partie
   */
  async inviteFriendToGame(friendId: string, gameId: string): Promise<void> {
    if (!this.currentUser) {
      throw new Error('Utilisateur non connecté')
    }

    const invitation = {
      id: '', // Sera généré par push
      fromUserId: this.currentUser.uid,
      fromUserName: (await this.getUserProfile())?.name || 'Utilisateur',
      toUserId: friendId,
      gameId,
      timestamp: Date.now(),
      status: 'pending'
    }

    const invitationRef = push(ref(this.getDatabase(), 'gameInvitations'))
    invitation.id = invitationRef.key!
    await set(invitationRef, invitation)
  }

  /**
   * Écouter les changements de statut des amis
   */
  onFriendsStatusChange(callback: (friends: Friend[]) => void): () => void {
    if (!this.currentUser) {
      return () => {}
    }

    const friendsRef = ref(this.getDatabase(), `friends/${this.currentUser.uid}`)
    
    const unsubscribe = onValue(friendsRef, async () => {
      const friends = await this.getFriendsList()
      callback(friends)
    })

    this.friendsListeners.push(unsubscribe)
    return unsubscribe
  }

  /**
   * Mettre à jour le statut en ligne
   */
  private async updateOnlineStatus(isOnline: boolean): Promise<void> {
    if (!this.currentUser) return

    const userRef = ref(this.getDatabase(), `users/${this.currentUser.uid}`)
    await set(userRef, {
      ...((await get(userRef)).val() || {}),
      isOnline,
      lastSeen: Date.now()
    })
  }

  /**
   * Configurer le système de présence
   */
  private setupPresenceSystem(): void {
    if (!this.currentUser) return

    // Marquer comme en ligne
    this.updateOnlineStatus(true)

    // Marquer comme hors ligne lors de la déconnexion
    window.addEventListener('beforeunload', () => {
      this.updateOnlineStatus(false)
    })

    // Heartbeat toutes les 30 secondes
    setInterval(() => {
      if (this.currentUser) {
        this.updateOnlineStatus(true)
      }
    }, 30000)
  }

  /**
   * Vérifier si deux utilisateurs sont amis
   */
  private async areUsersFriends(userId1: string, userId2: string): Promise<boolean> {
    const friendRef = ref(this.getDatabase(), `friends/${userId1}/${userId2}`)
    const snapshot = await get(friendRef)
    return snapshot.exists()
  }

  /**
   * Mettre à jour le compteur d'amis
   */
  private async updateFriendsCount(userId: string): Promise<void> {
    const friendsRef = ref(this.getDatabase(), `friends/${userId}`)
    const snapshot = await get(friendsRef)
    
    const friendsCount = snapshot.exists() ? Object.keys(snapshot.val()).length : 0
    
    const userRef = ref(this.getDatabase(), `users/${userId}`)
    const userSnapshot = await get(userRef)
    
    if (userSnapshot.exists()) {
      await set(userRef, {
        ...userSnapshot.val(),
        friendsCount
      })
    }
  }

  /**
   * Nettoyer les listeners
   */
  destroy(): void {
    this.friendsListeners.forEach(unsubscribe => unsubscribe())
    this.friendsListeners = []
  }
}

// Instance singleton - création paresseuse
let _friendsSystemInstance: FriendsSystem | null = null

export function getFriendsSystem(): FriendsSystem {
  if (!_friendsSystemInstance) {
    _friendsSystemInstance = new FriendsSystem()
  }
  return _friendsSystemInstance
}
