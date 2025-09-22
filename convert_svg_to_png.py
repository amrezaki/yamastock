n#!/usr/bin/env python3
"""
Script pour convertir le logo SVG Yama en PNG
Génère plusieurs tailles pour l'application mobile
"""

from PIL import Image, ImageDraw
import os

def create_y_logo_from_svg(size, filename):
    """Crée un logo Y basé sur le design SVG existant"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Calculer les dimensions relatives (basées sur le SVG 512x512)
    center = size // 2
    radius = int(size * 0.47)  # 240/512 * size
    
    # Couleurs du gradient (approximation)
    bg_color = (124, 58, 237)  # #7C3AED
    inner_color = (139, 92, 246)  # #8B5CF6
    border_color = (76, 29, 149)  # #4C1D95
    
    # Dessiner le cercle de fond
    draw.ellipse([center - radius, center - radius, center + radius, center + radius], 
                 fill=bg_color, outline=border_color, width=max(2, size//64))
    
    # Dessiner un cercle intérieur pour l'effet de gradient
    inner_radius = int(radius * 0.85)
    draw.ellipse([center - inner_radius, center - inner_radius, center + inner_radius, center + inner_radius], 
                 fill=inner_color)
    
    # Dessiner la lettre Y (basée sur le path SVG)
    # Convertir les coordonnées du SVG (512x512) vers notre taille
    scale = size / 512
    
    # Points du Y (convertis du SVG)
    y_points = [
        (180, 160), (256, 280), (332, 160), (380, 160), (280, 320), 
        (280, 400), (232, 400), (232, 320), (132, 160)
    ]
    
    # Convertir les coordonnées
    scaled_points = [(int(x * scale), int(y * scale)) for x, y in y_points]
    
    # Dessiner le Y avec des lignes
    line_width = max(2, int(size / 64))
    
    # Branche gauche
    draw.line([scaled_points[0], scaled_points[1]], fill='white', width=line_width)
    # Branche droite  
    draw.line([scaled_points[2], scaled_points[1]], fill='white', width=line_width)
    # Tige
    draw.line([scaled_points[1], scaled_points[4]], fill='white', width=line_width)
    # Base gauche
    draw.line([scaled_points[4], scaled_points[6]], fill='white', width=line_width)
    # Base droite
    draw.line([scaled_points[4], scaled_points[5]], fill='white', width=line_width)
    
    # Dessiner les éléments décoratifs
    dot_size = max(1, int(size / 128))
    
    # Point central
    center_dot = int(4 * scale)
    draw.ellipse([center - center_dot, center - center_dot, center + center_dot, center + center_dot], 
                 fill='white')
    
    # Points décoratifs autour
    decorative_dots = [
        (200, 200), (312, 200), (200, 312), (312, 312)
    ]
    
    for x, y in decorative_dots:
        dot_x = int(x * scale)
        dot_y = int(y * scale)
        dot_radius = max(1, int(2 * scale))
        draw.ellipse([dot_x - dot_radius, dot_y - dot_radius, dot_x + dot_radius, dot_y + dot_radius], 
                     fill='white')
    
    # Sauvegarder l'image
    output_dir = os.path.dirname(filename)
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
    
    img.save(filename, 'PNG')
    print(f"✅ Logo créé: {filename} ({size}x{size})")

def main():
    print("🎨 Conversion du logo SVG Yama en PNG...")
    
    # Créer les différents logos
    create_y_logo_from_svg(1024, 'assets/images/icon.png')
    create_y_logo_from_svg(1024, 'assets/images/adaptive-icon.png')
    create_y_logo_from_svg(200, 'assets/images/splash-icon.png')
    create_y_logo_from_svg(32, 'assets/images/favicon.png')
    
    print("🎉 Tous les logos ont été générés avec succès!")
    print("📱 Le logo sera visible après le prochain build de l'application.")

if __name__ == "__main__":
    main()
