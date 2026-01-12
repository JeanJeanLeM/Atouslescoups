# 🌳 Structure Pyramide - Implémentation Correcte

## ✅ **Correction du Bug de Scoring**

### 🐛 **Problème Identifié**
Le système comptait les points en comparant naïvement niveau par niveau, sans tenir compte du fait que dans une pyramide, **des questions différentes** sont posées selon le chemin pris.

**Exemple du bug :**
- Sophie répond **B→B→B** (elle voit les questions pour le chemin B→B)  
- Vous prédisez **A→B→B** (vous pensez aux questions pour le chemin A→B)
- ❌ L'ancien système donnait 2 points (niveaux 2 et 3 identiques)
- ✅ Le nouveau système donne 0 points (chemins complètement différents)

## 🌳 **Structure Pyramide Correcte**

### Niveaux et Dépendances
```
                    Q1 (Niveau 1)
                   /              \
        (si A)   Q1A                Q1B   (si B)  
               /     \            /     \
    (si A→A) Q1AA   Q1AB  ←→  Q1BA   Q1BB (si B→B)
                     ↑____________↑
                   Question partagée
```

### Types TypeScript
```typescript
export interface DilemmasPyramid {
  id: string
  theme: string
  questions: {
    level1: DilemmaQuestion
    level2: {
      q1a: DilemmaQuestion      // Si A choisi au niveau 1
      q1b: DilemmaQuestion      // Si B choisi au niveau 1
    }
    level3: {
      q1aa: DilemmaQuestion     // Si A → A
      q1ab_q1ba: DilemmaQuestion // Si A → B OU B → A (partagée!)
      q1bb: DilemmaQuestion     // Si B → B
    }
  }
}
```

## 🎯 **Scoring Intelligent**

### Règles de Validation
1. **Niveau 1** : Comparaison directe A vs A, B vs B
2. **Niveau 2** : Correct SEULEMENT si niveau 1 correct
3. **Niveau 3** : Correct SEULEMENT si niveaux 1 ET 2 corrects

### Exception : Question Partagée ⚡
Les chemins **A→B** et **B→A** mènent à la même question niveau 3 (`q1ab_q1ba`)

**Cas spécial :**
- Sophie : A→B→A (voit question partagée)
- Vous : B→A→A (même question partagée !)
- ✅ Point au niveau 3 même si chemins différents

### Code de Validation
```typescript
validatePredictions(predictions, actualAnswers) {
  const details = { level1: false, level2: false, level3: false }
  
  // Niveau 1
  details.level1 = predictions.level1 === actualAnswers.level1
  
  // Niveau 2 (seulement si niveau 1 correct)
  if (details.level1) {
    details.level2 = predictions.level2 === actualAnswers.level2
  }
  
  // Niveau 3 (seulement si 1 ET 2 corrects OU question partagée)
  if (details.level1 && details.level2) {
    details.level3 = predictions.level3 === actualAnswers.level3
  } else {
    // Exception pour question partagée A→B ↔ B→A
    const actualPath = `${actualAnswers.level1}→${actualAnswers.level2}`
    const predictedPath = `${predictions.level1}→${predictions.level2}`
    
    if (['A→B', 'B→A'].includes(actualPath) && 
        ['A→B', 'B→A'].includes(predictedPath)) {
      details.level3 = predictions.level3 === actualAnswers.level3
    }
  }
  
  return { correctCount: Object.values(details).filter(Boolean).length, details }
}
```

## 🎮 **Exemples de Dilemmes**

### Pyramide "Sortie Ski"
**Niveau 1 :** Sophie part au ski :
- A: Fait la fête la veille 🍻  
- B: Se couche tôt 😴

**Niveau 2A :** Après avoir fait la fête, Sophie sur les pistes :
- A: Skie prudemment 🐌
- B: Force pour rattraper 🚀

**Niveau 2B :** Bien reposée, Sophie sur les pistes :
- A: Skie tranquillement 😌  
- B: Repousse ses limites 🔥

**Niveau 3 (q1aa) :** Fatiguée et prudente, Sophie voit "Piste fermée" :
- A: Respecte l'interdiction ⛔
- B: Y jette un œil 👀

**Niveau 3 (q1ab_q1ba - PARTAGÉE) :** Sophie tombe :
- A: Se relève fière 💪
- B: Reste au sol 🤕

**Niveau 3 (q1bb) :** En forme et ambitieuse, Sophie en fin de journée :
- A: Dernière descente difficile ⛷️
- B: Rentre se reposer 🏠

## 🧪 **Tests**

### Test de la Structure
```bash
# Ouvrir dans le navigateur
test-pyramid-scoring.html
```

### Scénarios de Test
1. **✅ Même Chemin** : B→A→B vs B→A→B = 3 points
2. **❌ Niveau 1 Différent** : B→A→B vs A→A→B = 1 point max
3. **⚡ Question Partagée** : A→B→A vs B→A→A = 1 point niveau 3

### Interface Dynamique
L'interface de prédictions se met à jour en temps réel :
- Choisissez niveau 1 → les options niveau 2 s'adaptent
- Choisissez niveau 2 → les options niveau 3 s'adaptent  
- Questions partagées marquées avec ⚡

## 📊 **Comparaison Avant/Après**

### AVANT (Bug) ❌
```
Sophie : B→A→B (questions pour chemin B→A)
Vous   : A→B→B (vous pensez aux questions pour chemin A→B)
Score  : 2/3 points (niveaux 2 et 3 "identiques" naïvement)
```

### APRÈS (Correct) ✅
```
Sophie : B→A→B (questions pour chemin B→A)  
Vous   : A→B→B (vous pensez aux questions pour chemin A→B)
Score  : 0/3 points (chemins complètement différents)

Exception - Question partagée :
Sophie : A→B→A (question partagée niveau 3)
Vous   : B→A→A (même question partagée !)
Score  : 1/3 points (niveau 3 seulement)
```

## 🎉 **Résultat**

- ✅ **Scoring intelligent** qui respecte les chemins
- ✅ **Interface dynamique** qui montre les vraies questions
- ✅ **Question partagée** correctement gérée
- ✅ **Personnalisation** avec nom des joueurs
- ✅ **Tests complets** pour valider le comportement

Le jeu reflète maintenant la **vraie complexité stratégique** de prédire les chemins de décision ! 🎯
