# � Documentation Technique API Média Pro
*Un guide complet alliant simplicité conceptuelle et rigueur technique.*

---

## 📋 Informations Générales
- **Base URL** : `http://localhost:8080/media_congo/api`
- **Format d'échange** : `application/json`
- **Authentification** : Token JWT (Header.Payload.Signature)

---

## � 1. Authentification & Sécurité

### 👶 Concept : Devenir Membre
C'est comme se fabriquer une carte de membre pour entrer dans le club.

### 🛠️ Fiche Technique : Inscription
- **Endpoint** : `/auth/register.php`
- **Méthode** : `POST`
- **Body** :
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "avatar": "url (optionnel)"
}
```
- **Réponses** : 
  - `201` : Créé avec succès.
  - `400` : Données manquantes ou email déjà utilisé.

### 🛠️ Fiche Technique : Connexion
- **Endpoint** : `/auth/login.php`
- **Méthode** : `POST`
- **Body** :
```json
{
  "email": "string",
  "password": "string"
}
```
- **Réponse (200 OK)** : Retourne un `token` et l'objet `user` (id, username, role).

---

## 📝 2. Gestion du Contenu (Posts)

### 👶 Concept : Le Livre d'Histoires
Lire ce que les autres racontent ou écrire au tableau (si tu es le maître).

### 🛠️ Fiche Technique : Liste des Posts
- **Endpoint** : `/posts.php`
- **Méthode** : `GET`
- **Description** : Récupère tous les posts triés par date décroissante. Inclut les compteurs de likes et commentaires.

### 🛠️ Fiche Technique : Création de Post
- **Endpoint** : `/posts.php`
- **Méthode** : `POST`
- **Restriction** : `role === 'admin'` uniquement.
- **Body** :
```json
{
  "user_id": "int",
  "type": "text | image | video | link",
  "content": "string",
  "mediaUrl": "url (obligatoire si image/video)",
  "videoLink": "url (obligatoire si link)"
}
```

---

## ❤️ 3. Interactions Sociales

### 👶 Concept : Les Bisous & Les Mots
Liker pour dire "J'aime" ou commenter pour discuter.

### 🛠️ Fiche Technique : Likes
- **Endpoint** : `/like.php`
- **Méthode** : `POST`
- **Logique** : Bascule (Toggle). Si déjà liké, supprime le like. Sinon, l'ajoute.
- **Body** : `{ "user_id": int, "post_id": int }`

### �️ Fiche Technique : Commentaires
- **Lecture** : `GET /comments.php?post_id=X`
- **Ajout** : `POST /comments.php`
- **Body** : `{ "post_id": int, "user_id": int, "content": string }`
- **Réponse** : `200` avec l'ID du nouveau commentaire.

---

## 📊 4. Administration (Dashboard)

### 👶 Concept : Compter les Points
Savoir combien de monde est venu et ce qu'ils ont fait.

### 🛠️ Fiche Technique : Statistiques
- **Endpoint** : `/stats.php`
- **Méthode** : `GET`
- **Retourne** : Totaux (publications, vues, likes, commentaires) et données graphiques des 7 derniers jours.

---

## � Codes d'État HTTP (Cheat Sheet)
- **200 OK** : Tout s'est bien passé.
- **201 Created** : Nouveau truc créé avec succès.
- **400 Bad Request** : Tu as oublié de donner des informations importantes.
- **401 Unauthorized** : Ta "Clé Magique" n'est pas bonne ou tu n'es pas connecté.
- **403 Forbidden** : Tu n'as pas le bon rôle (ex: tu n'es pas Admin).
- **404 Not Found** : Ce que tu cherches n'existe pas.
- **500 Server Error** : Le serveur a un petit mal de ventre.

---
*Document généré avec précision pour l'équipe technique de Média Pro.*
