import QRCode from 'qrcode'
import { URLConfig } from './urlConfig'

/**
 * Utilitaire pour générer des QR codes pour rejoindre les parties
 */
export class QRCodeGenerator {
  
  /**
   * Générer un QR code pour rejoindre une partie
   */
  static async generateGameQRCode(gameId: string, baseUrl?: string): Promise<string> {
    try {
      const joinUrl = baseUrl || URLConfig.getJoinGameURL(gameId)
      
      const qrCodeDataURL = await QRCode.toDataURL(joinUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#1f2937',  // Couleur sombre
          light: '#ffffff'  // Fond blanc
        },
        errorCorrectionLevel: 'M'
      })
      
      return qrCodeDataURL
    } catch (error) {
      console.error('Erreur lors de la génération du QR code:', error)
      throw new Error('Impossible de générer le QR code')
    }
  }

  /**
   * Générer un QR code avec style personnalisé pour A Tous Les Coups
   */
  static async generateStyledGameQRCode(gameId: string, baseUrl?: string): Promise<string> {
    try {
      const joinUrl = baseUrl || URLConfig.getJoinGameURL(gameId)
      
      const qrCodeDataURL = await QRCode.toDataURL(joinUrl, {
        width: 300,
        margin: 3,
        color: {
          dark: '#8b5cf6',  // Violet du thème
          light: '#ffffff'  // Fond blanc
        },
        errorCorrectionLevel: 'H' // Haute correction d'erreur pour plus de fiabilité
      })
      
      return qrCodeDataURL
    } catch (error) {
      console.error('Erreur lors de la génération du QR code stylé:', error)
      throw new Error('Impossible de générer le QR code stylé')
    }
  }

  /**
   * Générer un mini QR code pour les partages
   */
  static async generateMiniQRCode(gameId: string, baseUrl?: string): Promise<string> {
    try {
      const joinUrl = baseUrl || URLConfig.getJoinGameURL(gameId)
      
      const qrCodeDataURL = await QRCode.toDataURL(joinUrl, {
        width: 128,
        margin: 1,
        color: {
          dark: '#374151',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'L'
      })
      
      return qrCodeDataURL
    } catch (error) {
      console.error('Erreur lors de la génération du mini QR code:', error)
      throw new Error('Impossible de générer le mini QR code')
    }
  }

  /**
   * Générer un code de partie alphanumérique court
   */
  static generateGameCode(): string {
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // Évite les caractères ambigus
    let result = ''
    
    for (let i = 0; i < 6; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length))
    }
    
    return result
  }

  /**
   * Valider un code de partie
   */
  static isValidGameCode(code: string): boolean {
    // Code de 6 caractères alphanumériques
    const codeRegex = /^[A-Z0-9]{6}$/
    return codeRegex.test(code.toUpperCase())
  }

  /**
   * Formater un code de partie pour l'affichage
   */
  static formatGameCode(code: string): string {
    // Ajouter des espaces pour la lisibilité : ABC DEF
    const cleanCode = code.toUpperCase().replace(/\s/g, '')
    if (cleanCode.length === 6) {
      return `${cleanCode.slice(0, 3)} ${cleanCode.slice(3)}`
    }
    return cleanCode
  }

  /**
   * Générer l'URL complète de jointure
   */
  static generateJoinUrl(gameId: string, baseUrl?: string): string {
    return `${baseUrl || window.location.origin}?join=${gameId}`
  }

  /**
   * Extraire le code de partie depuis l'URL
   */
  static extractGameCodeFromUrl(url?: string): string | null {
    try {
      const urlToCheck = url || window.location.href
      const urlObj = new URL(urlToCheck)
      return urlObj.searchParams.get('join')
    } catch (error) {
      console.error('Erreur lors de l\'extraction du code de partie:', error)
      return null
    }
  }

  /**
   * Générer un QR code avec logo intégré (avancé)
   */
  static async generateQRCodeWithLogo(gameId: string, logoUrl?: string, baseUrl?: string): Promise<string> {
    try {
      const joinUrl = baseUrl || URLConfig.getJoinGameURL(gameId)
      
      // QR code de base
      const qrCodeDataURL = await QRCode.toDataURL(joinUrl, {
        width: 400,
        margin: 4,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H' // Nécessaire pour intégrer un logo
      })
      
      // Si pas de logo, retourner le QR code simple
      if (!logoUrl) {
        return qrCodeDataURL
      }
      
      // TODO: Intégrer le logo au centre du QR code
      // Cela nécessiterait une manipulation d'image plus avancée
      // Pour l'instant, on retourne le QR code simple
      return qrCodeDataURL
      
    } catch (error) {
      console.error('Erreur lors de la génération du QR code avec logo:', error)
      throw new Error('Impossible de générer le QR code avec logo')
    }
  }
}


