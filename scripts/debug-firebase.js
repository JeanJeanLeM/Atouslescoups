#!/usr/bin/env node

/**
 * Utilitaire de debug Firebase pour le développement
 * Aide à surveiller l'état des parties en temps réel
 */

console.log('🔥 DEBUG FIREBASE - À Tous Les Coups');
console.log('=====================================\n');

console.log('📋 Instructions de Debug Firebase:\n');

console.log('1️⃣ Console Firebase Web:');
console.log('   https://console.firebase.google.com');
console.log('   → Realtime Database → Voir données en temps réel\n');

console.log('2️⃣ Debug dans le Navigateur:');
console.log('   F12 → Console → Coller le code suivant:\n');

console.log('```javascript');
console.log('// Activer logs Firebase détaillés');
console.log('localStorage.debug = "*firebase*";');
console.log('');
console.log('// Logger tous les événements de jeu');
console.log('window.debugGame = true;');
console.log('');
console.log('// Voir état actuel du jeu');
console.log('console.log("🎮 Game State:", window.gameState);');
console.log('');
console.log('// Surveiller connexions Firebase');
console.log('firebase.database().ref(".info/connected").on("value", (snap) => {');
console.log('  console.log("🔥 Firebase connected:", snap.val());');
console.log('});');
console.log('```\n');

console.log('3️⃣ Surveillance Réseau:');
console.log('   F12 → Network → Filter: WS');
console.log('   → Voir messages WebSocket Firebase en temps réel\n');

console.log('4️⃣ Erreurs Courantes et Solutions:\n');

console.log('❌ "Permission denied" Firebase:');
console.log('   → Vérifier règles de sécurité');
console.log('   → Tester en mode emulator: npm run firebase:emulators\n');

console.log('❌ QR codes ne fonctionnent pas:');
console.log('   → npm run network:help');
console.log('   → Utiliser npm run dev:network\n');

console.log('❌ Joueurs ne se synchronisent pas:');
console.log('   → Vérifier connexion internet');
console.log('   → F5 pour rafraîchir tous les onglets\n');

console.log('❌ Timer ne fonctionne pas:');
console.log('   → Vérifier timerDuration dans gameState');
console.log('   → npm run test:multiplayer pour valider logique\n');

console.log('5️⃣ Tests Rapides:\n');

console.log('🧪 Tests automatisés:    npm run test:multiplayer');
console.log('🌐 Test réseau local:    npm run test:network');  
console.log('👥 Simulateur GUI:       Ouvrir test-multiplayer.html');
console.log('📱 Test QR codes:        Ouvrir test-qr-network.html');
console.log('🔥 Tous les tests:       npm run test:all\n');

console.log('6️⃣ Monitoring en Temps Réel:\n');

console.log('Dans la console navigateur, pour surveiller une partie:');
console.log('```javascript');
console.log('// Suivre une partie spécifique');
console.log('const gameId = "ABC123"; // Votre ID de partie');
console.log('firebase.database().ref(`games/${gameId}`).on("value", (snap) => {');
console.log('  const game = snap.val();');
console.log('  console.log("🎮 Game Update:", game);');
console.log('  ');
console.log('  if (game?.currentTurn) {');
console.log('    console.log("🎯 Turn:", game.currentTurn);');
console.log('  }');
console.log('  ');
console.log('  if (game?.players) {');
console.log('    const playerList = Object.values(game.players);');
console.log('    console.log("👥 Players:", playerList.map(p => ({');
console.log('      name: p.name, score: p.totalScore, ready: p.isReady');
console.log('    })));');
console.log('  }');
console.log('});');
console.log('```\n');

console.log('7️⃣ Outils de Debug Avancés:\n');

console.log('🔍 Inspecter état complet:');
console.log('```javascript');
console.log('// Dans la console du simulateur (test-multiplayer.html)');
console.log('console.log("🎮 Full Game State:", gameState);');
console.log('validateGame(); // Vérifier cohérence');
console.log('```\n');

console.log('📊 Analyser performance:');
console.log('```javascript');
console.log('// Mesurer temps de réponse Firebase');
console.log('const start = performance.now();');
console.log('firebase.database().ref("test").set({timestamp: Date.now()}).then(() => {');
console.log('  console.log("🔥 Firebase latency:", performance.now() - start, "ms");');
console.log('});');
console.log('```\n');

console.log('🚨 Debug scoring pyramide:');
console.log('```javascript');
console.log('// Tester calculs de score manuellement');
console.log('const actual = {level1: "A", level2: "B", level3: "A"};');
console.log('const predicted = {level1: "B", level2: "A", level3: "A"};');
console.log('// Coller fonction calculatePyramidScore du simulateur');
console.log('console.log("Score:", calculatePyramidScore(predicted, actual));');
console.log('```\n');

console.log('💡 Conseils pour Debug Efficace:\n');

console.log('• Gardez simulateur ouvert dans un onglet séparé');
console.log('• Utilisez mode incognito pour tester multi-joueurs');
console.log('• Notez l\'IP locale: npm run network:help');
console.log('• Testez sur mobile avec QR codes réseau');
console.log('• Vérifiez Firebase Console pour données persistantes\n');

console.log('🎯 Workflow de Debug Recommandé:\n');

console.log('1. Modification code → npm run test:quick');
console.log('2. Test interface → F5 simulateur → "Simuler Tour"');
console.log('3. Test réseau → npm run dev:network → test mobile');
console.log('4. Debug Firebase → Console + logs navigateur');
console.log('5. Validation finale → npm run test:all\n');

console.log('✅ Prêt pour débugger ! Bonne chance ! 🚀');
console.log('\nPour plus d\'aide: GUIDE_TESTS_MULTIJOUEUR.md');
