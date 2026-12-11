<div align="center">

# 🦓 Zebry Gestion

**Bot Discord multi-fonctions pour la gestion complète de votre serveur**

[![Version](https://img.shields.io/badge/version-1.0.0-black?style=for-the-badge&logo=discord&logoColor=white)](https://github.com/)
[![Discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.js.org/)
[![Node.js](https://img.shields.io/badge/node.js-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/mongodb-6%2B-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)

*Modération · Antiraid · Tickets · Reaction Roles · Captcha · Tempvoc · Embed Builder · Commandes custom*

</div>

---

## 📖 Sommaire

- [✨ Fonctionnalités](#-fonctionnalités)
- [📋 Prérequis](#-prérequis)
- [🚀 Installation](#-installation)
- [⚙️ Configuration](#️-configuration)
- [🎮 Commandes](#-commandes)
- [🔧 Configuration avancée](#-configuration-avancée)
- [📁 Structure du projet](#-structure-du-projet)
- [🐛 Résolution de problèmes](#-résolution-de-problèmes)
- [🛠️ Développement](#️-développement)
- [📝 Licence](#-licence)

---

## ✨ Fonctionnalités

<table>
<tr>
<td width="50%">

### 🔨 Modération
- `ban`, `kick`, `mute`, `unmute`, `warn`
- `clear` (suppression en masse)
- `lock` / `unlock` (verrouillage de salons)
- Sanctions persistées en base

### 🛡️ Antiraid (8 modules)
- **Antitoken** : détection de raids par joins massifs
- **Antichannel** : protection contre la création/suppression massive de salons
- **Antirole** : protection contre la création de rôles
- **Antiwebhook** : protection contre les webhooks malveillants
- **Antiban** : protection contre les bans massifs
- **Antieveryone** : protection contre les mentions @everyone
- **Antideco** : protection contre les kicks massifs
- **Creation limit** : blocage des comptes trop récents
- Whitelist + punitions (kick / ban / derank)

### 🎫 Tickets & Modmail
- Panels de tickets avec boutons
- Modal de création (sujet + description)
- Claim, fermeture, ajout/retrait de membres
- Transcripts automatiques en `.txt`
- Logs dédiés
- **Modmail** : DM le bot → ticket créé automatiquement

### 🎭 Reaction Roles
- 3 modes : **select menu**, **boutons**, **réactions emoji**
- Limite de rôles configurable (0 = illimité)
- Persistance en base (survit aux redémarrages)

</td>
<td width="50%">

### 🔊 Vocaux temporaires
- Salon hub → création automatique d'un vocal personnel
- Panel de contrôle : renommer, limite, lock, unlock
- Autoriser/expulser des membres
- Claim du salon
- Suppression auto quand vide

### 🔐 Captcha
- Bouton de vérification + modal code
- Rôle attribué après validation
- Kick automatique après délai configurable
- Table de sessions avec TTL 10 min

### 🎨 Embed Builder
- Génération interactive avec boutons
- Titre, description, couleur, footer, image, thumbnail, auteur
- Champs illimités (max 25)
- Sauvegarde et chargement de templates

### 🔧 Commandes personnalisées
- Création de commandes custom
- Variables : `{user}`, `{mention}`, `{server}`, `{membercount}`, `{channel}`
- Gestion complète (add / edit / delete / list / clear)

### 🌐 Multi-langues
- FR / EN par défaut
- Système extensible (fichiers JSON dans `locales/`)
- Commande `+lang` pour changer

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
| **Système** | Windows / Linux / macOS | Linux (VPS) |

---

## 🚀 Installation

### 1. Cloner / créer le projet

```bash
git clone <ton-repo> zebry-gestion
cd zebry-gestion
