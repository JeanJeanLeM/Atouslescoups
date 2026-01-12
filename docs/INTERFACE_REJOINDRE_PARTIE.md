# 🎨 Interface - Écran "Rejoindre une Partie"

## 📱 Vue d'Ensemble

L'écran "Rejoindre une partie" propose une interface moderne et intuitive avec trois onglets distincts.

---

## 🎯 Structure de l'Écran

```
┌─────────────────────────────────────────────────────────┐
│  ← Retour                        Salut Joueur ! 👋      │
├─────────────────────────────────────────────────────────┤
│                                                          │
│                        🎮                                │
│                                                          │
│              Rejoindre une partie                        │
│     Entre le code, scanne le QR ou rejoins un ami       │
│                                                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  [⌨️ Code]  [📷 QR Code]  [👥 Amis]            │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │              [CONTENU DU MODE]                     │  │
│  │                                                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │              💡 Besoin d'aide ?                    │  │
│  │  • Demande le code à l'organisateur                │  │
│  │  • Scanne le QR code affiché                       │  │
│  │  • Rejoins un ami en ligne                         │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 1️⃣ Mode Code Manuel

```
┌─────────────────────────────────────────────────────────┐
│                        🎯                                │
│                                                          │
│                  Code de partie                          │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │                  A B C D E F                       │  │
│  │                                                    │  │
│  └──────────────────────────────────────────────────┘  │
│        Code à 6 lettres fourni par l'organisateur       │
│                                                          │
│                   ✅ Code valide !                       │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │          🔍 Rejoindre la partie                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │         Exemples de codes:                         │  │
│  │     [ABC DEF]         [TEST ME]                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### États du Champ de Saisie

#### Vide
```
┌──────────────────────────────────────────────────┐
│                                                    │
│                  A B C D E F                       │
│                  (placeholder)                     │
│                                                    │
└──────────────────────────────────────────────────┘
```

#### En cours de saisie (3/6)
```
┌──────────────────────────────────────────────────┐
│                                                    │
│                  A B C _ _ _                       │
│                                                    │
└──────────────────────────────────────────────────┘
                ⏳ 3/6 caractères
```

#### Code valide (6/6)
```
┌──────────────────────────────────────────────────┐
│                                                    │
│                  A B C D E F                       │
│                                                    │
└──────────────────────────────────────────────────┘
                ✅ Code valide !
```

#### Code invalide
```
┌──────────────────────────────────────────────────┐
│                                                    │
│                  A B C 1 2 3                       │
│                                                    │
└──────────────────────────────────────────────────┘
                ❌ Format incorrect
```

---

## 2️⃣ Mode Scanner QR

### État Initial
```
┌─────────────────────────────────────────────────────────┐
│                        📷                                │
│                                                          │
│                  Scanner QR Code                         │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │            [Zone de scan caméra]                   │  │
│  │                                                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│          🎯 Pointe ta caméra vers le QR code            │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │            🚀 Démarrer le scan                     │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│      Assure-toi d'autoriser l'accès à ta caméra        │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Scan en Cours
```
┌─────────────────────────────────────────────────────────┐
│                        📷                                │
│                                                          │
│                  Scanner QR Code                         │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │         [Flux vidéo de la caméra]                  │  │
│  │              [Cadre de scan]                       │  │
│  │                                                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  🟢 Scanner actif - Recherche d'un QR code...           │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │            ⏹️ Arrêter le scan                      │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### QR Code Détecté
```
┌─────────────────────────────────────────────────────────┐
│                        📷                                │
│                                                          │
│                  Scanner QR Code                         │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │          ✅ QR Code détecté !                      │  │
│  │                                                    │  │
│  │      Code de partie: ABCDEF                        │  │
│  │                                                    │  │
│  │      Connexion en cours...                         │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 3️⃣ Mode Amis

### Liste avec Amis
```
┌─────────────────────────────────────────────────────────┐
│                        👥                                │
│                                                          │
│                  Rejoindre un ami                        │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  EN PARTIE (2)                                     │  │
│  ├──────────────────────────────────────────────────┤  │
│  │  ┌────────────────────────────────────────────┐  │  │
│  │  │  👩 Alice                    🟢 En partie  │  │  │
│  │  │  🎮 En partie                          ➡️  │  │  │
│  │  └────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────┐  │  │
│  │  │  👨 Bob                      🟢 En partie  │  │  │
│  │  │  🎮 En partie                          ➡️  │  │  │
│  │  └────────────────────────────────────────────┘  │  │
│  ├──────────────────────────────────────────────────┤  │
│  │  AUTRES AMIS (3)                                   │  │
│  ├──────────────────────────────────────────────────┤  │
│  │  ┌────────────────────────────────────────────┐  │  │
│  │  │  🧑 Charlie                 🟡 En ligne    │  │  │
│  │  │  💤 Pas en partie                          │  │  │
│  │  └────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────┐  │  │
│  │  │  👩‍🦰 Diana                   ⚫ Hors ligne │  │  │
│  │  │  ⚫ Hors ligne                             │  │  │
│  │  └────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────┐  │  │
│  │  │  👦 Ethan                    🟢 En partie  │  │  │
│  │  │  🎮 En partie                          ➡️  │  │  │
│  │  └────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Liste Vide
```
┌─────────────────────────────────────────────────────────┐
│                        👥                                │
│                                                          │
│                  Rejoindre un ami                        │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │                      😢                            │  │
│  │                                                    │  │
│  │              Aucun ami en ligne                    │  │
│  │                                                    │  │
│  │   Ajoute des amis pour pouvoir rejoindre leurs    │  │
│  │              parties facilement !                  │  │
│  │                                                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Connexion en Cours
```
┌─────────────────────────────────────────────────────────┐
│                        👥                                │
│                                                          │
│                  Rejoindre un ami                        │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │                      🎮                            │  │
│  │                                                    │  │
│  │           Connexion à la partie...                 │  │
│  │                                                    │  │
│  │                    [Spinner]                       │  │
│  │                                                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 Palette de Couleurs

### Couleurs Principales
```css
Dégradé fond      : #38bdf8 → #e879f9 → #fb923c
Blanc/Transparent : rgba(255, 255, 255, 0.95)
Texte principal   : #1f2937 (gray-800)
Texte secondaire  : #6b7280 (gray-500)
```

### Couleurs par Statut

#### 🟢 En Partie (Disponible)
```css
Fond       : linear-gradient(green-50 → blue-50)
Bordure    : #86efac (green-300)
Badge      : #16a34a (green-600)
Indicateur : #4ade80 (green-400)
```

#### 🟡 En Ligne (Sans Partie)
```css
Fond       : #f9fafb (gray-50)
Bordure    : #e5e7eb (gray-200)
Badge      : #9ca3af (gray-400)
Indicateur : #9ca3af (gray-400)
```

#### ⚫ Hors Ligne
```css
Fond       : #f9fafb (gray-50)
Opacité    : 0.5
Badge      : #6b7280 (gray-500)
```

### Couleurs des Boutons

#### Bouton Principal (Rejoindre)
```css
Fond   : linear-gradient(#10b981 → #06b6d4 → #8b5cf6)
Texte  : #ffffff
Hover  : scale(1.05) + shadow-xl
```

#### Bouton Scanner
```css
Fond   : linear-gradient(#8b5cf6 → #ff6b9d → #f97316)
Texte  : #ffffff
Hover  : scale(1.05) + shadow-xl
```

#### Bouton Mode Actif
```css
Fond   : #ffffff
Texte  : #1f2937
Shadow : 0 10px 15px rgba(0, 0, 0, 0.1)
```

#### Bouton Mode Inactif
```css
Fond   : transparent
Texte  : rgba(255, 255, 255, 0.8)
Hover  : rgba(255, 255, 255, 1)
```

---

## ✨ Animations

### Icônes Principales
```css
🎮 (Titre)     : wiggle (2s, infinite)
🎯 (Code)      : pulse (2s, infinite)
📷 (Scanner)   : bounce (1s, infinite)
👥 (Amis)      : wiggle (2s, infinite)
```

### Transitions
```css
Mode switch    : 300ms ease
Button hover   : 200ms ease + scale(1.05)
Friend card    : 200ms ease + scale(1.05)
Input focus    : 300ms ease
```

### États de Chargement
```css
Spinner        : rotate 360° (1s, infinite)
Progress bar   : width transition (1s, ease)
Pulse          : opacity 0.5 ↔ 1 (2s, infinite)
```

---

## 📱 Responsive Design

### Mobile (< 640px)
```
- Sélecteur de mode : Grid 3 colonnes
- Texte des boutons : Réduit (emoji + mot court)
- Padding réduit : p-4 → p-3
- Taille police : text-xl → text-lg
```

### Tablet (640px - 1024px)
```
- Layout standard
- Largeur max : 640px (max-w-sm)
- Espacement normal
```

### Desktop (> 1024px)
```
- Layout standard
- Largeur max : 640px (max-w-sm)
- Centré horizontalement
- Espacement confortable
```

---

## 🎯 Points d'Interaction

### Cliquables
1. ← Bouton Retour (haut gauche)
2. [⌨️ Code] Onglet mode code
3. [📷 QR Code] Onglet mode scanner
4. [👥 Amis] Onglet mode amis
5. Champ de saisie du code
6. [Rejoindre la partie] Bouton principal
7. [ABC DEF] / [TEST ME] Exemples de codes
8. [Démarrer le scan] Bouton scanner
9. [Arrêter le scan] Bouton stop
10. Cartes d'amis en partie (avec bordure verte)

### Non Cliquables
- Cartes d'amis hors ligne (opacité réduite)
- Cartes d'amis en ligne sans partie
- Textes d'aide et d'information
- Indicateurs de statut

---

## 🔍 États Visuels

### Focus
```css
Input code : border-primary-500 (bleu)
Buttons    : outline-none + ring-2
```

### Hover
```css
Buttons       : scale(1.05) + shadow-xl
Friend cards  : scale(1.05) + brightness(105%)
Mode tabs     : opacity(1) si inactif
```

### Active
```css
Buttons      : scale(0.98)
Mode tabs    : bg-white + shadow-lg
```

### Disabled
```css
Buttons      : opacity(0.5) + cursor-not-allowed
Input        : bg-gray-100 + cursor-not-allowed
```

---

## 📐 Dimensions

### Éléments Principaux
```
Container principal : max-w-sm (640px)
Sélecteur de mode   : max-w-2xl (768px)
Champ de code       : w-full, h-16 (py-4)
Boutons principaux  : w-full, h-16 (py-4)
Cartes d'amis       : w-full, h-auto (p-4)
```

### Espacements
```
Padding écran    : px-4 py-8
Margin sections  : mb-6 / mb-8
Gap grid         : gap-2 / gap-3 / gap-4
Space between    : space-x-2 / space-y-3
```

### Rayons de Bordure
```
Écran principal  : rounded-3xl
Cartes           : rounded-2xl
Boutons          : rounded-xl
Badges           : rounded-full
```

---

## 🎭 Feedback Utilisateur

### Succès
```
✅ Code valide !
✅ QR Code détecté !
✅ Connexion réussie !
```

### En cours
```
⏳ 3/6 caractères
🟢 Scanner actif...
🎮 Connexion à la partie...
```

### Erreur
```
❌ Format incorrect
📵 Impossible d'accéder à la caméra
❌ Impossible de rejoindre la partie
```

### Information
```
💡 Besoin d'aide ?
🎯 Pointe ta caméra vers le QR code
👥 Aucun ami en ligne
```

---

## 🎨 Conclusion

L'interface "Rejoindre une partie" offre une expérience utilisateur moderne, intuitive et visuellement attrayante avec :

- ✨ Design cohérent avec le thème du jeu
- 🎯 Feedback visuel immédiat
- 📱 Interface responsive
- 🎨 Animations fluides
- 👥 Trois méthodes de connexion
- 🔍 États clairs et explicites

**Testez la démo pour voir l'interface en action !** 🚀

