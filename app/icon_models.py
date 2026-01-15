import json
import re
from typing import List, Dict, Optional
import numpy as np
from difflib import SequenceMatcher
import requests
from pathlib import Path

class NLPIconProcessor:
    def __init__(self):
        self.icon_data = []
        self.categories = {}
        self.keywords = {}
        
    def load_icon_data(self):
        """Load FontAwesome icon data"""
        # This would typically load from a JSON file or API
        # For now, we'll create a sample dataset
        self.icon_data = [
            {
                "name": "home",
                "display_name": "Home",
                "keywords": ["house", "home", "dwelling", "residence", "main"],
                "category": "building",
                "unicode": "f015",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "user",
                "display_name": "User",
                "keywords": ["person", "profile", "account", "human", "avatar"],
                "category": "users-people",
                "unicode": "f007",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "cog",
                "display_name": "Cog",
                "keywords": ["gear", "settings", "configuration", "mechanical"],
                "category": "business",
                "unicode": "f013",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "heart",
                "display_name": "Heart",
                "keywords": ["love", "like", "favorite", "emotion", "valentine"],
                "category": "medical-health",
                "unicode": "f004",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "star",
                "display_name": "Star",
                "keywords": ["favorite", "rating", "review", "excellent", "award"],
                "category": "shopping",
                "unicode": "f005",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "search",
                "display_name": "Search",
                "keywords": ["find", "magnifying", "zoom", "lookup", "discover"],
                "category": "system",
                "unicode": "f002",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "envelope",
                "display_name": "Envelope",
                "keywords": ["email", "mail", "message", "letter", "communication"],
                "category": "communication",
                "unicode": "f0e0",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "bell",
                "display_name": "Bell",
                "keywords": ["notification", "alert", "reminder", "alarm", "ring"],
                "category": "alert",
                "unicode": "f0f3",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "camera",
                "display_name": "Camera",
                "keywords": ["photo", "photography", "picture", "image", "snapshot"],
                "category": "media",
                "unicode": "f030",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "music",
                "display_name": "Music",
                "keywords": ["audio", "sound", "note", "melody", "song"],
                "category": "media",
                "unicode": "f001",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "shopping-cart",
                "display_name": "Shopping Cart",
                "keywords": ["cart", "ecommerce", "buy", "purchase", "store"],
                "category": "shopping",
                "unicode": "f07a",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "cloud",
                "display_name": "Cloud",
                "keywords": ["weather", "storage", "online", "internet", "data"],
                "category": "weather",
                "unicode": "f0c2",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "lock",
                "display_name": "Lock",
                "keywords": ["security", "privacy", "protected", "safe", "password"],
                "category": "security",
                "unicode": "f023",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "globe",
                "display_name": "Globe",
                "keywords": ["world", "earth", "international", "global", "web"],
                "category": "travel",
                "unicode": "f0ac",
                "styles": ["solid", "regular", "light", "thin"]
            },
            {
                "name": "wifi",
                "display_name": "Wifi",
                "keywords": ["wireless", "internet", "connection", "network", "signal"],
                "category": "communication",
                "unicode": "f1eb",
                "styles": ["solid", "regular", "light", "thin"]
            }
        ]
        
        # Build keyword index
        for icon in self.icon_data:
            for keyword in icon["keywords"]:
                if keyword not in self.keywords:
                    self.keywords[keyword] = []
                self.keywords[keyword].append(icon["name"])
            
            # Build category index
            category = icon["category"]
            if category not in self.categories:
                self.categories[category] = []
            self.categories[category].append(icon["name"])
    
    def search_icons(self, query: str, limit: int = 10) -> List[Dict]:
        """Search icons using natural language query"""
        print(f"🔍 Searching for: '{query}' with limit: {limit}")
        query = query.lower().strip()
        results = []
        
        # Exact name match
        for icon in self.icon_data:
            if query == icon["name"].lower() or query == icon["display_name"].lower():
                results.append({
                    **icon,
                    "score": 1.0,
                    "match_type": "exact_name"
                })
                print(f"✅ Found exact match: {icon['name']}")
                break
        
        # If no exact match, search in keywords
        if not results:
            for icon in self.icon_data:
                score = 0
                
                # Check in keywords
                for keyword in icon["keywords"]:
                    if query in keyword or keyword in query:
                        score += 0.3
                    elif SequenceMatcher(None, query, keyword).ratio() > 0.7:
                        score += 0.2
                
                # Check in display name
                if query in icon["display_name"].lower():
                    score += 0.4
                
                # Check in category
                if query in icon["category"]:
                    score += 0.2
                
                if score > 0:
                    results.append({
                        **icon,
                        "score": min(score, 1.0),
                        "match_type": "keyword"
                    })
                    print(f"✅ Found keyword match: {icon['name']} (score: {score})")
        
        # Sort by score
        results.sort(key=lambda x: x["score"], reverse=True)
        
        print(f"📊 Found {len(results)} results")
        
        return results[:limit]
    
    def get_categories(self) -> Dict:
        """Get all categories with icon counts"""
        return {
            category: {
                "count": len(icons),
                "icons": icons[:5]  # Return first 5 icons for preview
            }
            for category, icons in self.categories.items()
        }
    
    def get_icon_by_name(self, icon_name: str) -> Optional[Dict]:
        """Get icon data by exact name"""
        for icon in self.icon_data:
            if icon["name"] == icon_name:
                return icon
        return None


class SVGGenerator:
    def __init__(self):
        self.available_animations = ["spin", "pulse", "bounce", "fade", "shake", "rotate"]
    
    def generate_animated_svg(
        self,
        icon_name: str,
        size: int = 100,
        color: str = "#4a6fa5",
        rotation: int = 0,
        animation_type: str = "spin",
        animation_duration: float = 2.0,
        style: str = "solid"
    ) -> str:
        """Generate animated SVG for an icon"""
        
        # Map style to FontAwesome style code
        style_codes = {
            "solid": "fas",
            "regular": "far",
            "light": "fal",
            "thin": "fat"
        }
        style_prefix = style_codes.get(style, "fas")
        
        # Create SVG with animation
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg width="{size}" height="{size}" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <style>
        /* Transparent background */
        .background {{ fill: none; }}
        
        /* Icon styling */
        .icon {{
            fill: {color};
            transform-origin: center;
            transform: rotate({rotation}deg);
            {self._get_animation_css(animation_type, animation_duration)}
        }}
        
        /* Hover effects */
        .icon:hover {{
            opacity: 0.9;
            cursor: pointer;
        }}
        
        /* Animation keyframes */
        {self._get_animation_keyframes(animation_type)}
    </style>
    
    <rect class="background" width="512" height="512"/>
    
    <!-- Icon content based on icon name -->
    {self._get_icon_path(icon_name, style_prefix)}
</svg>'''
        
        return svg
    
    def _get_animation_css(self, animation_type: str, duration: float) -> str:
        """Get CSS animation properties"""
        animations = {
            "spin": f"animation: spin {duration}s linear infinite;",
            "pulse": f"animation: pulse {duration}s ease-in-out infinite;",
            "bounce": f"animation: bounce {duration}s ease-in-out infinite;",
            "fade": f"animation: fade {duration}s ease-in-out infinite;",
            "shake": f"animation: shake {duration}s ease-in-out infinite;",
            "rotate": f"animation: rotate {duration}s linear infinite;",
            "none": ""
        }
        return animations.get(animation_type, "")
    
    def _get_animation_keyframes(self, animation_type: str) -> str:
        """Get CSS keyframes for animations"""
        keyframes = {
            "spin": """
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            """,
            "pulse": """
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                }
            """,
            "bounce": """
                @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
            """,
            "fade": """
                @keyframes fade {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }
            """,
            "shake": """
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                    20%, 40%, 60%, 80% { transform: translateX(5px); }
                }
            """,
            "rotate": """
                @keyframes rotate {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            """
        }
        return keyframes.get(animation_type, "")
    
    def _get_icon_path(self, icon_name: str, style_prefix: str = "fas") -> str:
        """Get SVG path for icon (simplified version)"""
        # In a real implementation, this would fetch from FontAwesome or use a local library
        # Here's a simplified version with a few common icons
        icon_paths = {
            "home": '<path class="icon" d="M256 114.5L512 303v205H0V303z"/>',
            "user": '<path class="icon" d="M256 256c70.7 0 128-57.3 128-128S326.7 0 256 0 128 57.3 128 128s57.3 128 128 128zm0 64c-106.0 0-192 86-192 192v64h384v-64c0-106-86-192-192-192z"/>',
            "heart": '<path class="icon" d="M462.3 62.6C407.5 15.9 326 24.3 275.7 76.2L256 96.5l-19.7-20.3C186.1 24.3 104.5 15.9 49.7 62.6c-62.8 53.6-66.1 149.8-9.9 207.9l193.5 199.8c6.2 6.4 14.4 9.7 22.6 9.7 8.2 0 16.4-3.2 22.6-9.7L472.2 270.5c56.4-58.1 53-154.3-9.9-207.9z"/>',
            "star": '<path class="icon" d="M508.6 204.6l-178-25.9-79.5-161.1C245.4 6.8 234.7 0 223.1 0c-11.6 0-22.3 6.8-27.1 17.6L116.5 178.7l-178 25.9c-12.4 1.8-22.4 10.7-26.3 22.7s-.4 24.7 8.3 33.3l128.7 125.5-30.4 177c-2.1 12.3 2.9 24.6 13.1 32.1 10.2 7.5 23.8 8.8 35.1 3.5L256 439.8l159.0 83.6c11.3 5.3 24.8 4.0 35.1-3.5 10.2-7.5 15.2-19.8 13.1-32.1l-30.4-177 128.7-125.5c8.7-8.5 11.4-21.3 8.3-33.3s-13.9-20.9-26.3-22.7z"/>',
            "search": '<path class="icon" d="M505 442.7L405.3 343c-4.5-4.5-10.6-7-17-7H372c27.6-35.3 44-79.7 44-128C416 93.1 322.9 0 208 0S0 93.1 0 208s93.1 208 208 208c48.3 0 92.7-16.4 128-44v16.3c0 6.4 2.5 12.5 7 17l99.7 99.7c9.4 9.4 24.6 9.4 33.9 0l28.3-28.3c9.4-9.4 9.4-24.6.1-34zM208 336c-70.7 0-128-57.2-128-128 0-70.7 57.2-128 128-128 70.7 0 128 57.2 128 128 0 70.7-57.2 128-128 128z"/>',
            "cog": '<path class="icon" d="M487.4 315.7l-42.6-24.6c4.3-23.2 4.3-47 0-70.2l42.6-24.6c7.9-4.6 10.6-14.4 6.1-22.2l-40-69.3c-4.6-7.9-14.4-10.6-22.2-6.1l-42.6 24.6c-17.2-14.7-37.4-26.5-59.5-34.5V28.7c0-9.1-7.4-16.5-16.5-16.5h-80c-9.1 0-16.5 7.4-16.5 16.5v49.2c-22.1 8.1-42.3 20-59.5 34.5L88.7 123c-7.9-4.6-17.6-1.9-22.2 6.1l-40 69.3c-4.6 7.9-1.9 17.6 6.1 22.2l42.6 24.6c-4.3 23.2-4.3 47 0 70.2l-42.6 24.6c-7.9 4.6-10.6 14.4-6.1 22.2l40 69.3c4.6 7.9 14.4 10.6 22.2 6.1l42.6-24.6c17.2 14.7 37.4 26.5 59.5 34.5v49.2c0 9.1 7.4 16.5 16.5 16.5h80c9.1 0 16.5-7.4 16.5-16.5v-49.2c22.1-8.1 42.3-20 59.5-34.5l42.6 24.6c7.9 4.6 17.6 1.9 22.2-6.1l40-69.3c4.6-7.8 1.9-17.6-6.1-22.2zM256 336c-44.1 0-80-35.9-80-80s35.9-80 80-80 80 35.9 80 80-35.9 80-80 80z"/>'
        }
        
        # Default to a simple circle if icon not found
        default_path = '<circle class="icon" cx="256" cy="256" r="200"/>'
        
        return icon_paths.get(icon_name, default_path)
    
    def download_svg(self, svg_data: str, filename: str = "icon.svg") -> bytes:
        """Prepare SVG data for download"""
        return svg_data.encode('utf-8')
