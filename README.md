<div align="center">

# 🦓 Zebry Gestion

**Bot Discord multi-fonctions pour la gestion complète de votre serveur**

[![Version](https://img.shields.io/badge/version-1.1.0-black?style=for-the-badge&logo=discord&logoColor=white)](https://github.com/bymael/zebry-gestion)
[![Discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.js.org/)
[![Node.js](https://img.shields.io/badge/node.js-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/mongodb-6%2B-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

[🔗 Dépôt](https://github.com/bymael/zebry-gestion) · [📦 Écosystème Zebry](#-écosystème-zebry) · [🐛 Signaler un bug](https://github.com/bymael/zebry-gestion/issues)

</div>

---

## 📖 Sommaire

- [✨ Fonctionnalités](#-fonctionnalités)
- [📋 Prérequis](#-prérequis)
- [🚀 Installation](#-installation)
- [⚙️ Configuration](#️-configuration)
- [🎮 Commandes](#-commandes)
- [🔀 Renommer une commande](#-renommer-une-commande)
- [📁 Structure du projet](#-structure-du-projet)
- [🐛 Résolution de problèmes](#-résolution-de-problèmes)
- [🌐 Écosystème Zebry](#-écosystème-zebry)

---

## ✨ Fonctionnalités

<table>
<tr>
<td width="50%">

### 🔨 Modération
- `ban`, `kick`, `mute`, `unmute`, `warn`
- `clear`, `lock`, `unlock`
- Sanctions persistées en base
- Ghost ping détecté et loggé

### 🛡️ Antiraid (8 modules)
- Antitoken, antiupdate, antichannel, antirole
- Antiwebhook, antiban, antieveryone, antideco
- Whitelist + punitions
- Creation limit (âge minimum du compte)

### 🎫 Tickets & Modmail
- Panels interactifs avec boutons
- Claim, close, rating 5 étoiles
- Statut dans le nom du salon
- Transcripts automatiques
- Modmail en MP (markdown + embed)

### 🎭 Reaction Roles
- 3 modes : select, boutons, réactions
- Max rôles configurable
- Persistance en base

### 🔊 Vocaux temporaires
- Salon hub → création auto
- Panel : renommer, lock, limite, claim
- Suppression auto quand vide

</td>
<td width="50%">

### 🔐 Captcha
- Bouton + modal de code
- Rôle attribué après validation
- Kick auto après délai

### 🎨 Embed Builder
- Génération interactive avec boutons
- Titre, description, couleur, footer, image
- Sauvegarde / chargement de templates

### 🔧 Commandes custom
- Variables `{user}`, `{mention}`, `{server}`...
- Gestion complète (add/edit/delete/list)
- **🔀 Renommage dynamique** via `+renamecmd`

### 🎉 Giveaways
- Persistants en base (survit aux redémarrages)
- `end`, `reroll`
- `choose` avec vérification vocale

### 🌐 Multi-langues
- FR / EN par défaut
- Système extensible (JSON)

### 📊 Statut personnalisé
- Streaming avec texte `Zebry Dev 1.0`
- URL configurable via `+setstreamurl`
- Rotatif (3 activités)

</td>
</tr>
</table>

---

## 📋 Prérequis

| Composant | Version minimale | Recommandé |
|-----------|------------------|------------|
| **Node.js** | 18.x | 20.x LTS |
| **MongoDB** | 5.x | 6.x |
| **discord.js** | 14.x | 14.16+ |

---

## 🚀 Installation

### 1. Cloner le projet

```bash
git clone https://github.com/bymael/zebry-gestion.git
cd zebry-gestion
