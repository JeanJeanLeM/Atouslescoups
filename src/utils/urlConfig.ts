/**
 * Configuration des URLs pour les QR codes et le partage
 * Gère automatiquement localhost vs réseau local vs production
 */

export class URLConfig {
  
  /**
   * Obtenir l'URL de base selon l'environnement
   */
  static getBaseURL(): string {
    // En production (domaines déployés)
    if (this.isProduction()) {
      return window.location.origin
    }
    
    // Variable d'environnement personnalisée (si définie)
    const envUrl = import.meta.env.VITE_BASE_URL
    if (envUrl) {
      return envUrl
    }
    
    // Détecter si on utilise --host (réseau local)
    if (this.isNetworkMode()) {
      const networkIP = this.getNetworkIP()
      if (networkIP) {
        return `http://${networkIP}:${window.location.port}`
      }
    }
    
    // Fallback localhost (ne fonctionne que sur le même appareil)
    return window.location.origin
  }
  
  /**
   * Générer une URL complète pour rejoindre une partie
   */
  static getJoinGameURL(gameId: string): string {
    const baseUrl = this.getBaseURL()
    return `${baseUrl}?join=${gameId}`
  }
  
  /**
   * Vérifier si on est en production
   */
  private static isProduction(): boolean {
    const hostname = window.location.hostname
    return !hostname.includes('localhost') && 
           !hostname.includes('127.0.0.1') && 
           !hostname.match(/^192\.168\./) &&
           !hostname.match(/^10\./) &&
           !hostname.match(/^172\.(1[6-9]|2[0-9]|3[01])\./)
  }
  
  /**
   * Vérifier si on utilise le mode réseau (--host)
   */
  private static isNetworkMode(): boolean {
    const hostname = window.location.hostname
    return hostname.match(/^192\.168\./) || 
           hostname.match(/^10\./) ||
           hostname.match(/^172\.(1[6-9]|2[0-9]|3[01])\./) ||
           hostname === '0.0.0.0'
  }
  
  /**
   * Essayer de détecter l'IP réseau depuis l'hostname actuel
   */
  private static getNetworkIP(): string | null {
    const hostname = window.location.hostname
    
    // Si on est déjà sur une IP réseau, l'utiliser
    if (hostname.match(/^192\.168\./) || 
        hostname.match(/^10\./) ||
        hostname.match(/^172\.(1[6-9]|2[0-9]|3[01])\./)) {
      return hostname
    }
    
    // Si hostname est 0.0.0.0, on ne peut pas deviner l'IP
    return null
  }
  
  /**
   * Obtenir des instructions pour configurer le réseau
   */
  static getNetworkInstructions(): { 
    isLocalhost: boolean
    instructions: string[] 
    suggestedIP?: string
  } {
    const baseUrl = this.getBaseURL()
    const isLocalhost = baseUrl.includes('localhost') || baseUrl.includes('127.0.0.1')
    
    if (isLocalhost) {
      return {
        isLocalhost: true,
        instructions: [
          '📱 Les QR codes ne fonctionnent qu\'sur cet appareil',
          '🌐 Pour les autres appareils, utilisez:',
          '   npm run dev:network',
          '📋 Ou déployez sur Vercel/Netlify pour une vraie URL'
        ]
      }
    }
    
    return {
      isLocalhost: false,
      instructions: [
        '✅ QR codes fonctionnels sur le réseau local',
        `📱 URL: ${baseUrl}`,
        '🚀 Pour usage public, déployez sur un service cloud'
      ]
    }
  }
  
  /**
   * Afficher un avertissement si nécessaire
   */
  static showWarningIfNeeded(): void {
    const config = this.getNetworkInstructions()
    
    if (config.isLocalhost) {
      console.warn(`
🚫 QR CODES LOCALHOST DÉTECTÉS
==============================

Les QR codes générés utilisent localhost et ne fonctionneront 
que sur cet appareil.

Solutions:
1. 🌐 Mode réseau local: npm run dev:network
2. ☁️  Déploiement: https://vercel.com (gratuit)
3. 🔧 Tunnel: npx ngrok http 5173

URL actuelle: ${this.getBaseURL()}
      `)
    }
  }
}
