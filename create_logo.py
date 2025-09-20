#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

def create_y_logo(size, output_path):
    # Créer une image avec fond transparent
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Couleurs violettes
    purple_colors = [
        (139, 92, 246),  # Violet clair
        (124, 58, 237),  # Violet moyen
        (109, 40, 217),  # Violet foncé
    ]
    
    # Dessiner un cercle de fond avec dégradé
    center = size // 2
    radius = int(size * 0.4)
    
    # Cercle de fond violet
    draw.ellipse([center - radius, center - radius, center + radius, center + radius], 
                 fill=purple_colors[1], outline=purple_colors[2], width=max(2, size//128))
    
    # Dessiner la lettre Y
    font_size = int(size * 0.4)
    
    # Coordonnées pour la lettre Y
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
    small_radius = max(2, size // 64)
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

def main():
    # Créer le dossier assets/images s'il n'existe pas
    os.makedirs('assets/images', exist_ok=True)
    
    # Créer les différentes tailles de logos
    sizes = [
        (1024, 'icon.png'),
        (1024, 'adaptive-icon.png'),
        (200, 'splash-icon.png'),
        (32, 'favicon.png')
    ]
    
    for size, filename in sizes:
        create_y_logo(size, f'assets/images/{filename}')
    
    print("🎉 Tous les logos ont été générés avec succès!")

if __name__ == "__main__":
    main()
