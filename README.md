# 🎯 A Tous Les Coups - Jeu de Prédictions Multijoueur

Un jeu de soirée moderne et coloré où les joueurs prédisent les choix de leurs amis à travers des dilemmes en pyramide. Qui vous connaît le mieux ?

## 🎮 Concept du Jeu

**A Tous Les Coups** est un jeu de prédictions basé sur des dilemmes personnels. Chaque joueur répond à tour de rôle à 3 questions organisées en pyramide, pendant que les autres tentent de prédire ses choix pour gagner des points.

### 🔺 Système de Pyramide

```
        Q1 (Niveau 1)
       /              \
    Q1A                Q1B (Niveau 2)  
   /   \              /   \
Q1AA   Q1AB ←→ Q1BA   Q1BB (Niveau 3)
```

- **Niveau 1** : Question principale (2 choix)
- **Niveau 2** : Questions selon le choix niveau 1 (2 questions)  
- **Niveau 3** : Questions finales (3 questions, dont 1 partagée)

### 🏆 Système de Points

- **1 point** par bonne prédiction
- **+1 point bonus** si 3/3 prédictions correctes
- **Maximum 4 points** par tour

## ⚙️ Technologies

- **Frontend** : Vite + TypeScript + Tailwind CSS
- **Backend** : Firebase Realtime Database
- **Design** : Mobile-first, coloré, animations playful
- **Temps réel** : Synchronisation Firebase
- **QR Codes** : Rejoindre facilement les parties

## 🚀 Installation

### Prérequis
- Node.js 18+
- Compte Firebase

### Configuration

1. **Cloner le projet**
```bash
git clone <repository-url>
cd ATousLesCoups
npm install
```

2. **Configuration Firebase**
```bash
# Copier le fichier d'exemple
cp env.example .env
```

3. **Configurer Firebase**
Éditez `.env` avec vos vraies valeurs Firebase :
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.region.firebasedatabase.app/
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

4. **Lancer le développement**
```bash
npm run dev
```

## 🎯 Fonctionnalités

### ✨ Gameplay
- **20 pyramides de dilemmes** pré-créées
- **Timer 30 secondes** par défaut (configurable)
- **3-8 joueurs** simultanés
- **Prédictions en temps réel**
- **Calcul automatique des scores**

### 🎨 Interface
- **Design coloré** et moderne
- **Animations fluides** (wiggle, float, glow)
- **Mobile-first** responsive
- **QR Codes** pour rejoindre
- **Timer visuel** avec progression

### 🔥 Multijoueur
- **Synchronisation temps réel** Firebase
- **Codes de partie** alphanumériques
- **QR Codes** pour partage facile
- **Gestion des déconnexions**

### 👥 Fonctionnalités Sociales
- **Système d'amis** optionnel
- **Profils utilisateur**
- **Invitations directes**
- **Historique des parties**

### 🛡️ Contrôles Hôte
- **Démarrer/Terminer** la partie
- **Exclure des joueurs**
- **Passer des tours**
- **Modifier les paramètres**

## 📁 Structure du Projet

```
src/
├── components/           # Composants UI
│   ├── App.ts           # Application principale
│   ├── OnboardingScreen.ts
│   ├── GameMenuScreen.ts
│   ├── GameSetupScreen.ts
│   ├── GameLobbyScreen.ts
│   └── ...
├── core/                # Logique métier
│   ├── gameLogic.ts     # Logique A Tous Les Coups
│   ├── gameFlow.ts      # Gestionnaire de flux
│   ├── firebase.ts      # Configuration Firebase
│   ├── friendsSystem.ts # Système d'amis
│   └── hostControls.ts  # Contrôles hôte
├── data/
│   └── dilemmes.json    # 20 pyramides de dilemmes
├── game/
│   └── gameConfig.ts    # Configuration du jeu
├── types/
│   └── gameFlow.ts      # Types TypeScript
├── utils/
│   ├── gameCode.ts      # Génération codes partie
│   └── qrCodeGenerator.ts # Génération QR codes
└── main.ts              # Point d'entrée
```

## 🎨 Thème Visuel

### Couleurs
- **Rose** (`#ff6b9d`) - Niveau 1 pyramide
- **Violet** (`#8b5cf6`) - Niveau 2 pyramide  
- **Bleu cyan** (`#06b6d4`) - Niveau 3 pyramide
- **Gradients** partout pour modernité

### Animations
- `animate-bounce-slow` - Éléments décoratifs
- `animate-float` - Bulles flottantes
- `animate-wiggle` - Micro-interactions
- `animate-pulse-slow` - Éléments d'attente

## 🔧 Personnalisation

### Ajouter des Dilemmes

Éditez `src/data/dilemmes.json` :

```json
{
  "id": "pyramid_new",
  "theme": "Nouveau thème",
  "difficulty": "moyen",
  "questions": {
    "level1": {
      "id": "q1",
      "text": "Question niveau 1 ?",
      "optionA": { "text": "Option A", "emoji": "🅰️" },
      "optionB": { "text": "Option B", "emoji": "🅱️" }
    },
    "level2": {
      "q1a": { /* Question si choix A niveau 1 */ },
      "q1b": { /* Question si choix B niveau 1 */ }
    },
    "level3": {
      "q1aa": { /* Question A→A */ },
      "q1ab_q1ba": { /* Question partagée A→B et B→A */ },
      "q1bb": { /* Question B→B */ }
    }
  }
}
```

### Modifier les Paramètres

Dans `src/game/gameConfig.ts` :

```typescript
export const GAME_CONFIG = {
  id: 'a-tous-les-coups',
  name: 'A Tous Les Coups',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: 20,
  customSettings: [
    {
      key: 'timePerTurn',
      label: 'Temps par tour (secondes)',
      type: 'number',
      default: 30
    }
  ]
}
```

## 🎮 Flux de Jeu

1. **Onboarding** : Vidéo d'intro + règles
2. **Connexion** : Nom de joueur (auth optionnelle)
3. **Menu** : Créer ou rejoindre partie
4. **Configuration** : Paramètres (hôte seulement)
5. **Lobby** : QR code + attente joueurs
6. **Jeu** : Tours de dilemmes + prédictions
7. **Résultats** : Scores + classement final

## 📱 Déploiement

### Développement
```bash
npm run dev
```

### Production
```bash
# Build
npm run build

# Déploiement Firebase
firebase deploy
```

### Configuration Firebase

1. **Activer Realtime Database**
2. **Configurer les règles** :
```json
{
  "rules": {
    "games": {
      "$gameId": {
        ".read": true,
        ".write": true
      }
    },
    "users": {
      "$userId": {
        ".read": true,
        ".write": "$userId === auth.uid"
      }
    }
  }
}
```

## 🐛 Résolution de Problèmes

### Erreurs Communes

**Firebase non initialisé**
```bash
# Vérifier les variables d'environnement
cat .env
```

**QR Code ne fonctionne pas**
```bash
# Vérifier l'installation
npm list qrcode
```

**Timer désynchronisé**
- Vérifier la connexion Firebase Realtime Database
- Contrôler les règles de sécurité

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push vers la branche
5. Ouvrir une Pull Request

## 📄 Licence

MIT License - voir le fichier LICENSE pour plus de détails.

---

**🎉 Amusez-vous bien avec A Tous Les Coups !**

*Un jeu où la connaissance de vos amis devient votre meilleure arme* 🎯