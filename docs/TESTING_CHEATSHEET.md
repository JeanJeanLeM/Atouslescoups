# 🎯 Cheat Sheet - Tests Multijoueur

## ⚡ **Tests Rapides (< 2 minutes)**

```bash
# Tests automatisés complets
npm run test:multiplayer
# ✅ 7/7 tests scoring + validation + simulation + performance

# Tests rapides + build
npm run test:quick
# ✅ Tests logique + vérification build

# Configuration réseau
npm run network:help
# 📍 IP locale: 192.168.1.34 + instructions
```

## 🖥️ **Tests Interface (Standalone)**

```bash
# Simulateur multijoueur GUI
open test-multiplayer.html
# 🎮 Interface complète avec faux joueurs

# Test QR codes réseau
open test-qr-network.html
# 📱 Détection localhost/réseau + QR génération

# Test scoring pyramide
open test-pyramid-scoring.html
# 🌳 Validation logique pyramide interactive
```

## 🌐 **Tests Réseau Local**

```bash
# 1. Démarrer en mode réseau
npm run dev:network
# URL: http://192.168.1.34:5173

# 2. Tests multi-appareils
# PC: Créer partie
# Mobile: Scanner QR ou entrer code
# Jouer manche complète
```

## 🔥 **Debug Firebase Temps Réel**

```javascript
// Dans console navigateur (F12)

// 1. Activer logs détaillés
localStorage.debug = "*firebase*";

// 2. Surveiller partie en cours
const gameId = "ABC123";
firebase.database().ref(`games/${gameId}`).on("value", (snap) => {
  console.log("🎮 Game:", snap.val());
});

// 3. Tester connexion
firebase.database().ref(".info/connected").on("value", (snap) => {
  console.log("🔥 Connected:", snap.val());
});
```

## 🧪 **Scénarios de Test Critiques**

### **Scoring Pyramide** 🌳
```
✅ A→A→A vs A→A→A = 4pts (parfait)
❌ A→A→A vs B→A→A = 0pts (niveau 1 différent)
⚡ A→B→A vs B→A→A = 1pt (question partagée)
🚫 A→A→A vs B→B→B = 0pts (chemins différents)
```

### **Questions Partagées** ⚡
```
Sophie: A→B→? (voit question partagée niveau 3)
Vous:   B→A→? (même question partagée)
→ Vos réponses niveau 3 sont comparables
```

### **Timer & Synchronisation** ⏰
```
1. Timer démarre pour tous
2. Joueur actif répond
3. Autres prédisent en parallèle
4. Expiration → réponses automatiques
5. Scores calculés et synchronisés
```

## 🚀 **Workflow de Test Efficace**

### **Développement** (à chaque modif)
```bash
1. npm run test:quick           # 30 secondes
2. F5 test-multiplayer.html     # 1 minute
3. "Simuler Tour" → Check logs  # 30 secondes
```

### **Validation Réseau** (hebdomadaire)
```bash
1. npm run dev:network          # 1 fois
2. Mobile → http://IP:5173      # Test QR
3. Partie complète 2-4 joueurs # 5 minutes
```

### **Pre-Production** (avant release)
```bash
1. npm run test:all            # Tests complets
2. Déploiement: npx vercel     # URL prod
3. Tests multi-navigateurs     # Chrome/Safari/Firefox
4. Tests mobile iOS/Android    # QR codes
```

## 🐛 **Debug Common Issues**

### ❌ **QR Codes ne marchent pas**
```bash
Symptôme: Scanner ne trouve rien
Solution: npm run dev:network
Vérif:    test-qr-network.html → statut vert
```

### ❌ **Scores incorrects**  
```bash
Symptôme: Prédictions mal calculées
Debug:    npm run test:multiplayer
Vérif:    test-pyramid-scoring.html
```

### ❌ **Joueurs pas synchronisés**
```bash
Symptôme: États différents entre joueurs
Debug:    F12 → Console → firebase logs
Solution: Vérifier connexion internet
```

### ❌ **Timer ne fonctionne pas**
```bash
Symptôme: Pas de compte à rebours
Debug:    Console → gameState.timerDuration
Vérif:    test-multiplayer.html → Timer visible
```

## 📊 **Métriques de Qualité**

### **Performance** ⚡
```
✅ Tests scoring: < 1ms par calcul
✅ Sync Firebase: < 500ms
✅ Interface: < 2s chargement
```

### **Fiabilité** 🛡️
```
✅ Tests automatisés: 7/7 passent
✅ QR codes réseau: Statut vert
✅ Multi-appareils: Sync parfaite
```

### **UX** 😊
```
✅ Navigation fluide
✅ Messages d'erreur clairs
✅ Feedback temps réel
```

## 🎭 **Modes de Test**

### **Mode Solo** 🤖
- Simulateur GUI avec faux joueurs
- Tests automatisés sans interface
- Validation logique pure

### **Mode Réseau** 🌐  
- Tests multi-appareils même WiFi
- QR codes fonctionnels
- Latence réseau réelle

### **Mode Production** ☁️
- Déploiement Vercel/Netlify
- Tests global avec amis réels
- Performance à l'échelle

## 💡 **Pro Tips**

### **Développement**
```
• Gardez simulateur ouvert en permanence
• Mode incognito pour multi-onglets
• Raccourci IP locale dans favoris
• Console Firebase ouverte sur 2e écran
```

### **Debug**
```
• F12 → Network → Filter WS pour Firebase
• localStorage.debug pour logs détaillés  
• npm run debug:firebase pour aide
• Screenshots des erreurs pour ticket
```

### **Tests Rapides**
```
• npm run test:quick après chaque commit
• Simulateur "Simuler Tour" pour vérif UI
• test-qr-network.html pour vérif réseau
• Validation états avec validateGame()
```

## 🎯 **Checklist Pre-Release**

```
□ npm run test:all → ✅ Tous tests passent
□ test-multiplayer.html → ✅ Tous scénarios OK
□ npm run dev:network → ✅ QR codes fonctionnels
□ Partie complète 4 vrais joueurs → ✅ Aucun bug
□ Tests multi-navigateurs → ✅ Chrome/Safari/Firefox
□ Déploiement production → ✅ URL accessible
□ Tests mobile → ✅ iOS/Android QR codes
□ Performance monitoring → ✅ < 500ms latence
```

## 🚀 **Commandes Utiles**

```bash
# Tests essentiels
npm run test:multiplayer        # Tests automatisés complets
npm run test:quick             # Tests + build rapide
npm run test:all               # Validation complète

# Réseau et QR codes
npm run network:help           # Détection IP + instructions
npm run dev:network           # Mode réseau local

# Debug et aide  
npm run debug:firebase        # Guide debug Firebase
node scripts/test-simulator.js # Tests sans npm
```

**Avec ces outils, vous pouvez tester efficacement sans avoir besoin de 6 amis disponibles ! 🎉**
