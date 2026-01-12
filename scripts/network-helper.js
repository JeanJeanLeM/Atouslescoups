#!/usr/bin/env node

/**
 * Script d'aide pour configurer les QR codes réseau
 * Détecte automatiquement l'IP locale et donne des instructions
 */

import { networkInterfaces } from 'os';
import { execSync } from 'child_process';

function getLocalIP() {
  const nets = networkInterfaces();
  const results = {};

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip over non-IPv4 and internal addresses
      if (net.family === 'IPv4' && !net.internal) {
        if (!results[name]) {
          results[name] = [];
        }
        results[name].push(net.address);
      }
    }
  }

  // Chercher l'interface réseau principale
  const mainInterfaces = ['Wi-Fi', 'Ethernet', 'en0', 'wlan0', 'eth0'];
  
  for (const iface of mainInterfaces) {
    if (results[iface] && results[iface].length > 0) {
      return results[iface][0];
    }
  }

  // Fallback: première IP trouvée
  const firstInterface = Object.keys(results)[0];
  return firstInterface ? results[firstInterface][0] : null;
}

function main() {
  console.log('🌐 Configuration QR Codes - Détection Réseau\n');

  const localIP = getLocalIP();
  
  if (!localIP) {
    console.log('❌ Impossible de détecter l\'IP locale');
    console.log('📋 Vérifiez votre connexion réseau\n');
    return;
  }

  console.log(`📍 IP locale détectée: ${localIP}\n`);

  console.log('🚀 Pour des QR codes fonctionnels:\n');
  
  console.log('1️⃣ Mode réseau local (même WiFi):');
  console.log('   npm run dev:network');
  console.log(`   URL: http://${localIP}:5173\n`);

  console.log('2️⃣ Déploiement en ligne (recommandé):');
  console.log('   npx vercel');
  console.log('   URL: https://votre-app.vercel.app\n');

  console.log('3️⃣ Tunnel temporaire:');
  console.log('   npx ngrok http 5173');
  console.log('   URL: https://xyz.ngrok.io\n');

  console.log('📱 Testez vos QR codes:');
  console.log('   • Créez une partie');
  console.log('   • Scannez depuis un autre appareil');
  console.log('   • Vérifiez l\'indicateur coloré dans l\'app\n');

  // Suggérer de créer un .env.local
  console.log('💡 Configuration automatique:');
  console.log(`   echo "VITE_BASE_URL=http://${localIP}:5173" > .env.local`);
  console.log('   npm run dev:network\n');

  console.log('📖 Guide détaillé: DEPLOIEMENT_QR_CODES.md');
}

// Exécuter directement le script
main();
