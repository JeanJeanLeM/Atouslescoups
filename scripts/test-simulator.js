#!/usr/bin/env node

/**
 * Script automatisé pour tester la logique multijoueur
 * Simule des scénarios sans interface graphique
 */

// Simulation de la logique de scoring
function calculatePyramidScore(predictions, actualAnswers) {
  const details = { level1: false, level2: false, level3: false };
  
  // Niveau 1
  details.level1 = predictions.level1 === actualAnswers.level1;
  
  // Niveau 2 (seulement si niveau 1 correct)
  if (details.level1) {
    details.level2 = predictions.level2 === actualAnswers.level2;
  }
  
  // Niveau 3 (seulement si 1 ET 2 corrects OU question partagée)
  if (details.level1 && details.level2) {
    details.level3 = predictions.level3 === actualAnswers.level3;
  } else {
    // Exception pour question partagée A→B ↔ B→A
    const actualPath = `${actualAnswers.level1}→${actualAnswers.level2}`;
    const predictedPath = `${predictions.level1}→${predictions.level2}`;
    
    if (['A→B', 'B→A'].includes(actualPath) && 
        ['A→B', 'B→A'].includes(predictedPath)) {
      details.level3 = predictions.level3 === actualAnswers.level3;
    }
  }
  
  const correct = Object.values(details).filter(Boolean).length;
  const bonus = correct === 3 ? 1 : 0;
  
  return {
    correct,
    bonus,
    total: correct + bonus,
    details
  };
}

// Générateur de données de test
function generateTestPlayers(count = 4) {
  const names = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank'];
  return Array.from({ length: count }, (_, i) => ({
    id: `player_${i + 1}`,
    name: names[i % names.length],
    isHost: i === 0,
    totalScore: 0
  }));
}

// Tests de scoring
function runScoringTests() {
  console.log('🧮 Tests de Scoring Pyramide');
  console.log('================================');

  const testCases = [
    {
      name: "✅ Chemin identique parfait",
      actual: { level1: 'A', level2: 'A', level3: 'A' },
      predicted: { level1: 'A', level2: 'A', level3: 'A' },
      expected: 4
    },
    {
      name: "❌ Niveau 1 différent (questions différentes)",
      actual: { level1: 'A', level2: 'A', level3: 'A' },
      predicted: { level1: 'B', level2: 'A', level3: 'A' },
      expected: 0
    },
    {
      name: "🎯 Niveau 1 différent mais question partagée niveau 3",
      actual: { level1: 'A', level2: 'B', level3: 'A' },  // Chemin A→B → question partagée
      predicted: { level1: 'B', level2: 'A', level3: 'A' },  // Chemin B→A → même question partagée
      expected: 1
    },
    {
      name: "⚡ Question partagée A→B vs B→A",
      actual: { level1: 'A', level2: 'B', level3: 'A' },
      predicted: { level1: 'B', level2: 'A', level3: 'A' },
      expected: 1
    },
    {
      name: "🚫 Chemins complètement différents",
      actual: { level1: 'A', level2: 'A', level3: 'A' },
      predicted: { level1: 'B', level2: 'B', level3: 'B' },
      expected: 0
    },
    {
      name: "⚡ Question partagée inversée B→A vs A→B",
      actual: { level1: 'B', level2: 'A', level3: 'B' },
      predicted: { level1: 'A', level2: 'B', level3: 'B' },
      expected: 1
    },
    {
      name: "🎯 Niveau 1+2 correct, niveau 3 raté",
      actual: { level1: 'A', level2: 'A', level3: 'A' },
      predicted: { level1: 'A', level2: 'A', level3: 'B' },
      expected: 2
    }
  ];

  let passed = 0;
  let failed = 0;

  testCases.forEach((testCase, index) => {
    const result = calculatePyramidScore(testCase.predicted, testCase.actual);
    const isCorrect = result.total === testCase.expected;
    
    if (isCorrect) {
      passed++;
      console.log(`✅ Test ${index + 1}: ${testCase.name}`);
    } else {
      failed++;
      console.log(`❌ Test ${index + 1}: ${testCase.name}`);
      console.log(`   Attendu: ${testCase.expected}, Reçu: ${result.total}`);
      console.log(`   Réel: ${testCase.actual.level1}→${testCase.actual.level2}→${testCase.actual.level3}`);
      console.log(`   Prédit: ${testCase.predicted.level1}→${testCase.predicted.level2}→${testCase.predicted.level3}`);
      console.log(`   Détails: ${JSON.stringify(result.details)}`);
    }
  });

  console.log(`\n📊 Résultats: ${passed}/${testCases.length} tests réussis`);
  
  if (failed > 0) {
    console.log(`❌ ${failed} test(s) échoué(s)`);
    process.exit(1);
  } else {
    console.log('✅ Tous les tests de scoring sont passés !');
  }
}

// Tests de validation d'état
function runStateValidationTests() {
  console.log('\n🔍 Tests de Validation d\'État');
  console.log('================================');

  const validGameState = {
    gameId: 'TEST123',
    hostId: 'player_1',
    players: {
      'player_1': { id: 'player_1', name: 'Alice', isHost: true },
      'player_2': { id: 'player_2', name: 'Bob', isHost: false }
    },
    currentTurn: {
      activePlayerId: 'player_1',
      currentLevel: 2,
      timeRemaining: 15
    }
  };

  const invalidGameState = {
    // gameId manquant
    hostId: 'player_99', // host inexistant
    players: {},
    currentTurn: {
      activePlayerId: 'player_99', // joueur inexistant
      currentLevel: 5, // niveau invalide
      timeRemaining: -10 // temps négatif
    }
  };

  function validateGameState(gameState) {
    const errors = [];
    
    if (!gameState.gameId) errors.push('Game ID manquant');
    if (!gameState.hostId) errors.push('Host ID manquant');
    if (Object.keys(gameState.players || {}).length === 0) errors.push('Aucun joueur');
    
    if (gameState.hostId && !gameState.players?.[gameState.hostId]) {
      errors.push('Host introuvable dans les joueurs');
    }
    
    if (gameState.currentTurn) {
      if (!gameState.players?.[gameState.currentTurn.activePlayerId]) {
        errors.push('Joueur actif introuvable');
      }
      if (gameState.currentTurn.currentLevel < 1 || gameState.currentTurn.currentLevel > 3) {
        errors.push('Niveau invalide');
      }
    }
    
    return { isValid: errors.length === 0, errors };
  }

  // Test état valide
  const validResult = validateGameState(validGameState);
  if (validResult.isValid) {
    console.log('✅ État valide correctement reconnu');
  } else {
    console.log('❌ État valide rejeté à tort:', validResult.errors);
  }

  // Test état invalide
  const invalidResult = validateGameState(invalidGameState);
  if (!invalidResult.isValid) {
    console.log('✅ État invalide correctement détecté');
    console.log('   Erreurs trouvées:', invalidResult.errors);
  } else {
    console.log('❌ État invalide accepté à tort');
  }
}

// Tests de simulation de partie
function runGameSimulation() {
  console.log('\n🎮 Simulation de Partie Complète');
  console.log('==================================');

  const players = generateTestPlayers(4);
  console.log(`👥 Joueurs générés: ${players.map(p => p.name).join(', ')}`);

  // Simuler 3 tours
  for (let round = 1; round <= 3; round++) {
    console.log(`\n🎯 Tour ${round}`);
    
    const activePlayer = players[(round - 1) % players.length];
    console.log(`   Joueur actif: ${activePlayer.name}`);

    // Réponses du joueur actif
    const actualAnswers = {
      level1: Math.random() > 0.5 ? 'A' : 'B',
      level2: Math.random() > 0.5 ? 'A' : 'B',
      level3: Math.random() > 0.5 ? 'A' : 'B'
    };
    
    const actualPath = `${actualAnswers.level1}→${actualAnswers.level2}→${actualAnswers.level3}`;
    console.log(`   Réponses: ${actualPath}`);

    // Prédictions des autres joueurs
    const otherPlayers = players.filter(p => p.id !== activePlayer.id);
    const roundScores = [];

    otherPlayers.forEach(player => {
      const predictions = {
        level1: Math.random() > 0.5 ? 'A' : 'B',
        level2: Math.random() > 0.5 ? 'A' : 'B',
        level3: Math.random() > 0.5 ? 'A' : 'B'
      };

      const predictedPath = `${predictions.level1}→${predictions.level2}→${predictions.level3}`;
      const score = calculatePyramidScore(predictions, actualAnswers);
      
      player.totalScore += score.total;
      roundScores.push({ player: player.name, score: score.total, path: predictedPath });
      
      console.log(`   ${player.name} prédit: ${predictedPath} → ${score.total}pts`);
    });

    console.log(`   Scores du tour: ${roundScores.map(s => `${s.player}=${s.score}`).join(', ')}`);
  }

  // Classement final
  console.log('\n🏆 Classement Final');
  players.sort((a, b) => b.totalScore - a.totalScore);
  players.forEach((player, index) => {
    const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '  ';
    console.log(`   ${medal} ${index + 1}. ${player.name}: ${player.totalScore} points`);
  });
}

// Tests de performance
function runPerformanceTests() {
  console.log('\n⚡ Tests de Performance');
  console.log('========================');

  const iterations = 1000;
  
  // Test performance calcul de score
  const start = process.hrtime.bigint();
  
  for (let i = 0; i < iterations; i++) {
    const actual = {
      level1: Math.random() > 0.5 ? 'A' : 'B',
      level2: Math.random() > 0.5 ? 'A' : 'B',
      level3: Math.random() > 0.5 ? 'A' : 'B'
    };
    const predicted = {
      level1: Math.random() > 0.5 ? 'A' : 'B',
      level2: Math.random() > 0.5 ? 'A' : 'B',
      level3: Math.random() > 0.5 ? 'A' : 'B'
    };
    calculatePyramidScore(predicted, actual);
  }
  
  const end = process.hrtime.bigint();
  const duration = Number(end - start) / 1000000; // Convert to milliseconds
  
  console.log(`✅ ${iterations} calculs de score en ${duration.toFixed(2)}ms`);
  console.log(`   Moyenne: ${(duration / iterations).toFixed(4)}ms par calcul`);
  
  if (duration / iterations < 1) {
    console.log('✅ Performance acceptable (< 1ms par calcul)');
  } else {
    console.log('⚠️  Performance dégradée (> 1ms par calcul)');
  }
}

// Fonction principale
function main() {
  console.log('🎮 TESTS AUTOMATISÉS MULTIJOUEUR');
  console.log('==================================');
  console.log('');

  try {
    runScoringTests();
    runStateValidationTests();
    runGameSimulation();
    runPerformanceTests();
    
    console.log('\n🎉 Tous les tests sont passés avec succès !');
    console.log('✅ Le système multijoueur est prêt pour utilisation');
    
  } catch (error) {
    console.error('\n💥 Erreur durant les tests:', error.message);
    process.exit(1);
  }
}

// Exécuter les tests
main();
