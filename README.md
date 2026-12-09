# WanderWise

[![CI](https://github.com/B-Bilal05/wanderwise/actions/workflows/ci.yml/badge.svg)](https://github.com/B-Bilal05/wanderwise/actions/workflows/ci.yml)

> Application web full-stack de conseils de voyage intelligente, propulsée par l'IA.


---

## ✨ Fonctionnalités

| Module | Description |
|--------|-------------|
| 🔍 **Recherche destination** | Fiche complète : budget, lieux, météo, conseils IA |
| 🔄 **Comparateur de villes** | Comparaison côte à côte avec verdict IA |
| 💰 **Budget Planner** | Estimation détaillée selon vol, hôtel, nourriture, transport |
| 🗓️ **Itinéraire IA** | Planning jour par jour avec carte interactive |
| 🧳 **Packer AI** | Liste de bagages personnalisée avec checklist interactive |
| 🛡️ **Sécurité & Santé** | Conseils santé, numéros d'urgence, coutumes locales |
| 🤖 **Chatbot** | Assistant de voyage conversationnel |
| 🗺️ **Carte interactive** | Leaflet + OpenStreetMap avec marqueurs GPS |
| 🌤️ **Météo temps réel** | Température, humidité, vent via OpenWeatherMap |
| ❤️ **Favoris** | Sauvegarde locale des destinations préférées |
| 🤝 **Pour toi** | Recommandations basées sur 36 destinations et tes interactions récentes |
| 🌐 **Multilingue** | 8 langues avec support RTL (arabe, hébreu) |

---

## 🛠️ Stack Technique

- **Frontend** : Next.js 16 (App Router), TypeScript, Tailwind CSS
- **IA** : Groq API — Llama 3.3 70B (gratuit)
- **Carte** : Leaflet.js + React-Leaflet + OpenStreetMap
- **Météo** : OpenWeatherMap API
- **Stockage** : localStorage (favoris, checklist bagages, historique de recommandations)
- **Déploiement** : Vercel

---

## 🚀 Installation & Lancement

### Prérequis
- Node.js 20.9+
- Compte [Groq](https://console.groq.com) (gratuit)
- Compte [OpenWeatherMap](https://openweathermap.org/api) (gratuit)

Copie `.env.example` vers `.env.local`, puis remplace les valeurs d'exemple par tes propres clés :

```env
GROQ_API_KEY=your_groq_api_key
OPENWEATHER_API_KEY=your_openweathermap_api_key
OPENAI_API_KEY=your_openai_api_key
```

La clé météo est utilisée uniquement par la route serveur `/api/weather`.

### 1. Cloner le projet

## Protection des API IA

Les routes IA valident les entrées, limitent les corps JSON à 32 Ko et autorisent
10 requêtes par minute et par adresse IP pour chaque route. Les appels Groq ont
un timeout de 20 secondes et ne sont pas relancés automatiquement.

Le limiteur actuel conserve son état en mémoire du processus. Pour un déploiement
serverless ou multi-instance, remplace-le par un stockage partagé avant la mise
en production, sinon les limites ne seront pas globales.

