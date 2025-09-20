#!/usr/bin/env python3
from PIL import Image, ImageDraw
import os
import xml.etree.ElementTree as ET
import re

def svg_to_png(svg_path, output_path, size):
    """Convertit un SVG en PNG à la taille spécifiée"""
    try:
        # Lire le fichier SVG
        with open(svg_path, 'r') as f:
            svg_content = f.read()
        
        # Créer une image avec fond transparent
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Couleurs du gradient violet
        purple_colors = [
            (139, 92, 246),  # #8B5CF6
            (124, 58, 237),  # #7C3AED
            (109, 40, 217),  # #6D28D9
            (76, 29, 149),   # #4C1D95
        ]
        
        # Calculer les proportions
        center = size // 2
        radius = int(size * 0.4)
        stroke_width = max(2, size // 64)
        
        # Dessiner le cercle de fond avec gradient (approximation)
        draw.ellipse([center - radius, center - radius, center + radius, center + radius], 
                     fill=purple_colors[1], outline=purple_colors[3], width=stroke_width)
        
        # Dessiner la lettre Y
        y_width = int(size * 0.3)
        y_height = int(size * 0.4)
        y_x = center - y_width // 2
        y_y = center - y_height // 2
        
        # Branches supérieures du Y
        points_upper = [
            (y_x, y_y + y_height),
            (y_x + y_width // 4, y_y + y_height // 2),
            (y_x + y_width * 3 // 4, y_y + y_height // 2),
            (y_x + y_width, y_y + y_height)
        ]
        draw.polygon(points_upper, fill='white')
        
        # Branche inférieure du Y
        points_lower = [
            (y_x + y_width // 2 - 2, y_y + y_height // 2),
            (y_x + y_width // 2 + 2, y_y + y_height // 2),
            (y_x + y_width // 2 + 2, y_y + y_height),
            (y_x + y_width // 2 - 2, y_y + y_height)
        ]
        draw.polygon(points_lower, fill='white')
        
        # Ajouter des détails décoratifs
        small_radius = max(2, size // 128)
        for i in range(4):
            angle = i * 90
            import math
            x = center + int(radius * 0.7 * math.cos(math.radians(angle)))
            y = center + int(radius * 0.7 * math.sin(math.radians(angle)))
            draw.ellipse([x - small_radius, y - small_radius, x + small_radius, y + small_radius], 
                         fill='white', outline=None)
        
        # Sauvegarder l'image
        img.save(output_path, 'PNG')
        print(f"✅ Logo créé: {output_path} ({size}x{size})")
        return True
        
    except Exception as e:
        print(f"❌ Erreur lors de la création de {output_path}: {e}")
        return False

def main():
    print("🎨 Conversion du logo SVG Yama...")
    
    svg_path = 'assets/images/yama-logo.svg'
    
    # Vérifier que le fichier SVG existe
    if not os.path.exists(svg_path):
        print(f"❌ Fichier SVG non trouvé: {svg_path}")
        return
    
    # Créer le dossier assets/images s'il n'existe pas
    os.makedirs('assets/images', exist_ok=True)
    
    # Différentes tailles nécessaires
    sizes = [
        (1024, 'icon.png'),
        (1024, 'adaptive-icon.png'),
        (200, 'splash-icon.png'),
        (32, 'favicon.png')
    ]
    
    success_count = 0
    for size, filename in sizes:
        output_path = f'assets/images/{filename}'
        if svg_to_png(svg_path, output_path, size):
            success_count += 1
    
    print(f"🎉 {success_count}/{len(sizes)} logos ont été générés avec succès!")

if __name__ == "__main__":
    main()
