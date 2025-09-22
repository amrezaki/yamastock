const fs = require('fs');
const { createCanvas, loadImage } = require('canvas');

// Fonction pour convertir SVG en PNG
async function convertSvgToPng(svgPath, outputPath, size) {
  try {
    // Lire le fichier SVG
    const svgContent = fs.readFileSync(svgPath, 'utf8');
    
    // Créer un canvas
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Charger l'image SVG
    const img = await loadImage(`data:image/svg+xml;base64,${Buffer.from(svgContent).toString('base64')}`);
    
    // Dessiner l'image sur le canvas
    ctx.drawImage(img, 0, 0, size, size);
    
    // Sauvegarder en PNG
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(outputPath, buffer);
    
    console.log(`✅ Généré: ${outputPath} (${size}x${size})`);
  } catch (error) {
    console.error(`❌ Erreur lors de la génération de ${outputPath}:`, error.message);
  }
}

// Fonction principale
async function generateLogos() {
  console.log('🎨 Génération des logos Yama...');
  
  const svgPath = './assets/images/yama-logo.svg';
  
  // Différentes tailles nécessaires
  const sizes = [
    { size: 1024, name: 'icon.png' },
    { size: 1024, name: 'adaptive-09icon.png' },
    { size: 200, name: 'splash-icon.png' },
    { size: 32, name: 'favicon.png' }
  ];
  
  for (const { size, name } of sizes) {
    const outputPath = `./assets/images/${name}`;
    await convertSvgToPng(svgPath, outputPath, size);
  }
  
  console.log('🎉 Tous les logos ont été générés avec succès!');
}

// Exécuter si le script est appelé directement
if (require.main === module) {
  generateLogos().catch(console.error);
}

module.exports = { generateLogos };
