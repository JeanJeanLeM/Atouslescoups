import { getFirebaseAuth, getFirebaseRealtimeDB } from './firebase'
import { signInAnonymously, User, Auth } from 'firebase/auth'
import { ref, set, get, Database } from 'firebase/database'
import { getFriendsSystem, UserProfile } from './friendsSystem'

/**
 * Gestionnaire de comptes pour A Tous Les Coups
 * 
 * Permet la création de comptes anonymes avec profils personnalisés
 * et l'intégration avec le système d'amis
 */

export interface AccountCreationData {
  displayName: string
  avatar?: string
}

export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export class AccountManager {
  private auth?: Auth
  private db?: Database

  constructor() {
    // Initialisation paresseuse
    this.initializeFirebase()
  }

  private initializeFirebase(): void {
    try {
      this.auth = getFirebaseAuth()
      this.db = getFirebaseRealtimeDB()
    } catch (error) {
      console.warn('⚠️ Firebase pas encore initialisé, réessai plus tard...')
      // Réessayer dans 100ms
      setTimeout(() => this.initializeFirebase(), 100)
    }
  }

  private getAuth(): Auth {
    if (!this.getAuth()) {
      throw new Error('Firebase Auth n\'est pas encore initialisé')
    }
    return this.getAuth()
  }

  private getDatabase(): Database {
    if (!this.getDatabase()) {
      throw new Error('Firebase Realtime Database n\'est pas encore initialisé')
    }
    return this.getDatabase()
  }

  /**
   * Valider les données de création de compte
   */
  validateAccountData(data: AccountCreationData): ValidationResult {
    const errors: string[] = []

    // Validation du nom d'utilisateur
    if (!data.displayName || data.displayName.trim().length === 0) {
      errors.push('Le nom d\'utilisateur est requis')
    } else if (data.displayName.trim().length < 2) {
      errors.push('Le nom d\'utilisateur doit contenir au moins 2 caractères')
    } else if (data.displayName.trim().length > 20) {
      errors.push('Le nom d\'utilisateur ne peut pas dépasser 20 caractères')
    } else if (!/^[a-zA-Z0-9àâäéèêëïîôöùûüÿç\s\-_]+$/.test(data.displayName.trim())) {
      errors.push('Le nom d\'utilisateur contient des caractères non autorisés')
    }

    // Vérification des mots interdits
    const forbiddenWords = ['admin', 'moderateur', 'système', 'bot', 'support']
    const lowerName = data.displayName.toLowerCase()
    if (forbiddenWords.some(word => lowerName.includes(word))) {
      errors.push('Ce nom d\'utilisateur n\'est pas autorisé')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Vérifier si un nom d'utilisateur est déjà pris
   */
  async isUsernameAvailable(username: string): Promise<boolean> {
    try {
      const usersRef = ref(this.getDatabase(), 'users')
      const snapshot = await get(usersRef)
      
      if (!snapshot.exists()) return true

      const users = snapshot.val()
      const trimmedUsername = username.trim().toLowerCase()
      
      // Vérifier si le nom existe déjà (insensible à la casse)
      return !Object.values(users).some((user: any) => 
        user.name && user.name.toLowerCase() === trimmedUsername
      )
    } catch (error) {
      console.error('Erreur lors de la vérification du nom d\'utilisateur:', error)
      throw new Error('Impossible de vérifier la disponibilité du nom d\'utilisateur')
    }
  }

  /**
   * Créer un compte anonyme avec profil personnalisé
   */
  async createAccount(accountData: AccountCreationData): Promise<UserProfile> {
    try {
      // Validation des données
      const validation = this.validateAccountData(accountData)
      if (!validation.isValid) {
        throw new Error(validation.errors[0])
      }

      // Vérifier la disponibilité du nom
      const isAvailable = await this.isUsernameAvailable(accountData.displayName)
      if (!isAvailable) {
        throw new Error('Ce nom d\'utilisateur est déjà pris')
      }

      // Créer un compte anonyme Firebase
      const userCredential = await signInAnonymously(this.getAuth())
      const user = userCredential.user

      if (!user) {
        throw new Error('Erreur lors de la création du compte')
      }

      // Créer le profil utilisateur
      const userProfile = await getFriendsSystem().createOrUpdateProfile(
        accountData.displayName.trim(),
        accountData.avatar
      )

      console.log('✅ Compte créé avec succès:', userProfile)
      return userProfile
    } catch (error) {
      console.error('❌ Erreur lors de la création du compte:', error)
      throw error
    }
  }

  /**
   * Se connecter avec un compte existant (pour les sessions futures)
   */
  async signInAnonymously(): Promise<User | null> {
    try {
      const userCredential = await signInAnonymously(this.getAuth())
      return userCredential.user
    } catch (error) {
      console.error('❌ Erreur lors de la connexion:', error)
      throw new Error('Impossible de se connecter')
    }
  }

  /**
   * Obtenir le profil de l'utilisateur actuel
   */
  async getCurrentUserProfile(): Promise<UserProfile | null> {
    const user = this.getAuth().currentUser
    if (!user) return null

    return await getFriendsSystem().getUserProfile(user.uid)
  }

  /**
   * Se déconnecter
   */
  async signOut(): Promise<void> {
    try {
      await this.getAuth().signOut()
    } catch (error) {
      console.error('❌ Erreur lors de la déconnexion:', error)
      throw error
    }
  }

  /**
   * Vérifier si l'utilisateur est connecté
   */
  isSignedIn(): boolean {
    return !!this.getAuth().currentUser
  }

  /**
   * Générer un avatar aléatoire basé sur des emojis
   */
  generateRandomAvatar(): string {
    const avatars = [
      '😀', '😎', '🤩', '🥳', '😊', '😁', '🙂', '😉', '😇', '🥰',
      '😍', '🤗', '🤭', '🤔', '😴', '🤓', '🧐', '😋', '😛', '🤯',
      '🦄', '🐱', '🐶', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐸',
      '🚀', '⭐', '🌟', '💫', '🔥', '⚡', '🌈', '🎯', '🎮', '🎲'
    ]
    return avatars[Math.floor(Math.random() * avatars.length)]
  }

  /**
   * Obtenir des suggestions de noms d'utilisateur
   */
  generateUsernameSuggestions(baseName?: string): string[] {
    const base = baseName || 'Joueur'
    const adjectives = ['Cool', 'Pro', 'Epic', 'Super', 'Mega', 'Ultra', 'Ninja', 'Cosmic']
    const numbers = [Math.floor(Math.random() * 999) + 1]
    
    const suggestions: string[] = []
    
    // Suggestions avec adjectifs
    for (let i = 0; i < 3; i++) {
      const adj = adjectives[Math.floor(Math.random() * adjectives.length)]
      suggestions.push(`${adj}${base}`)
    }
    
    // Suggestions avec nombres
    for (let i = 0; i < 3; i++) {
      const num = Math.floor(Math.random() * 999) + 1
      suggestions.push(`${base}${num}`)
    }
    
    return suggestions
  }
}

// Instance singleton - création paresseuse  
let _accountManagerInstance: AccountManager | null = null

export function getAccountManager(): AccountManager {
  if (!_accountManagerInstance) {
    _accountManagerInstance = new AccountManager()
  }
  return _accountManagerInstance
}

