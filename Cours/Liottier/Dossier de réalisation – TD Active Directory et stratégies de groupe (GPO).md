
## Contexte du TP

Ce dossier explique étape par étape la réalisation du TD « stratégies de groupes » avec l’environnement Proxmox fourni dans le document TP Proxmox.

L’objectif principal est de mettre en place un environnement Windows Server avec Active Directory, DNS, DHCP et un poste client Windows 10 afin de travailler sur les stratégies locales, les GPO et l’administration du domaine.

Le TD est basé sur :

- Un serveur Windows Server 2019/2022
- Un poste client Windows 10 Professionnel
- Un réseau virtualisé sur Proxmox
- Un domaine Active Directory

---

# 1. Architecture réseau utilisée

## Machines utilisées

| Machine | Rôle | Adresse IP |
|---|---|---|
| Routeur Debian | Passerelle / NAT | 10.0.70.254 |
| G7serveur1 | AD DS + DNS + DHCP | 10.0.70.200 |
| G7client1 | Poste client Windows 10 | DHCP |

## Domaine Active Directory

Nom du domaine :

```txt
bts2526.fr
```

---

# 2. Architecture simplifiée du réseau

Dans cette version du TP, le routeur Debian et toute la configuration Internet/NAT ne sont plus utilisés.

Le TP fonctionne uniquement avec :

- un serveur Windows
- un client Windows 10
- un réseau interne Proxmox
- une communication DHCP entre le serveur et le client

## Machines utilisées

| Machine | Rôle | Adresse IP |
|---|---|---|
| G7serveur1 | AD DS + DNS + DHCP | 10.0.70.200 |
| G7client1 | Poste client Windows 10 | DHCP |

Le serveur distribue automatiquement les adresses IP au client grâce au service DHCP.

Le réseau utilisé est uniquement un réseau privé interne.

---

# 3. Installation du serveur Windows

## 3.1 Configuration réseau du serveur

Dans :

```txt
Panneau de configuration
→ Centre Réseau et partage
	→ Modifier les paramètres de la carte
```

Configurer :

| Paramètre | Valeur |
|---|---|
| IP | 10.0.70.200 |
| Masque | 255.255.255.0 |
| Passerelle | 10.0.70.254 |
| DNS | 10.0.70.200 |

---

## 3.2 Renommer le serveur

Dans :

```txt
Paramètres système avancés
→ Nom de l’ordinateur
```

Nom :

```txt
G7serveur1
```

Redémarrer la machine.

---

# 4. Installation Active Directory

## 4.1 Installation du rôle AD DS

Ouvrir :

```txt
Gestionnaire de serveur
→ Ajouter des rôles et fonctionnalités
```

Choisir :

```txt
Installation basée sur un rôle
```

Cocher :

```txt
Services de domaine Active Directory (AD DS)
```

Installer.

---

## 4.2 Promotion du serveur en contrôleur de domaine

Après l’installation :

```txt
Notification
→ Promouvoir ce serveur en contrôleur de domaine
```

Choisir :

```txt
Ajouter une nouvelle forêt
```

Nom de domaine :

```txt
bts2526.fr
```

Options :

| Paramètre | Valeur |
|---|---|
| Niveau fonctionnel | Windows Server 2022 |
| DNS | Activé |
| Mot de passe DSRM | DSRMgrp7* |

Installer puis redémarrer.

---

# 5. Installation du DHCP

## 5.1 Installation du rôle DHCP

Dans :

```txt
Gestionnaire de serveur
→ Ajouter des rôles
	→ Serveur DHCP
```

Installer.

---

## 5.2 Autorisation DHCP

Après installation :

```txt
Assistant DHCP
→ Autoriser
```

Cette étape est obligatoire dans un domaine Active Directory.

---

## 5.3 Création de l’étendue DHCP

Ouvrir :

```txt
Outils
→ DHCP
```

Créer une nouvelle étendue :

| Paramètre | Valeur |
|---|---|
| Début | 10.0.70.100 |
| Fin | 10.0.70.150 |
| Masque | 255.255.255.0 |
| Passerelle | 10.0.70.254 |
| DNS | 10.0.70.200 |
| Domaine | bts2526.fr |

Activer l’étendue.

---

# 6. Installation du client Windows 10

Installer Windows 10 Professionnel.

Le mode Professionnel est obligatoire pour rejoindre un domaine.

---

## 6.1 Vérification du DHCP

Sur le client :

```cmd
ipconfig /all
```

Vérifier :

- IP reçue du DHCP
- DNS du serveur
- Passerelle correcte

---

## 6.2 Tests réseau

```cmd
ping 10.0.70.254
ping 10.0.70.200
ping 8.8.8.8
```

---

## 6.3 Résolution DNS

Test :

```cmd
nslookup google.fr
```

Si problème DNS :

Ajouter un redirecteur dans le DNS Windows :

```txt
DNS
→ Propriétés du serveur
	→ Redirecteurs
		→ 8.8.8.8
```

---

# 7. Jonction du poste au domaine

Dans :

```txt
Paramètres système
→ Renommer ce PC (avancé)
	→ Domaine
```

Entrer :

```txt
bts2526.fr
```

Compte administrateur du domaine :

```txt
Administrateur
```

Redémarrer le poste.

---

# 8. Exercice 1 – Détail d’une connexion DHCP

## Fonctionnement DHCP

Le DHCP fonctionne en 4 étapes :

| Étape | Description |
|---|---|
| DHCP Discover | Le client cherche un serveur DHCP |
| DHCP Offer | Le serveur propose une IP |
| DHCP Request | Le client demande cette IP |
| DHCP ACK | Le serveur valide |

---

## Vérification

Commande :

```cmd
ipconfig /renew
```

Puis :

```cmd
ipconfig /all
```

---

# 9. Exercice 2 – Stratégie locale de sécurité

## 9.1 Création des utilisateurs

### Sur station1

Créer l’utilisateur local :

```txt
testloc
```

Mot de passe :

```txt
password
```

---

### Sur le serveur

Dans :

```txt
Outils
→ Utilisateurs et ordinateurs Active Directory
```

Créer :

```txt
test
```

Mot de passe :

```txt
password
```

---

## 9.2 Autoriser la modification de l’heure

Sur station1 :

```txt
secpol.msc
```

Chemin :

```txt
Stratégies locales
→ Attribution des droits utilisateur
	→ Modifier l’heure du système
```

Ajouter :

```txt
testloc
test
```

---

## 9.3 Test d’ouverture de session sur le contrôleur de domaine

Connexion avec :

```txt
bts2526\test
```

Résultat :

L’ouverture de session est refusée.

---

## Explication

Par défaut, seuls certains groupes peuvent ouvrir une session localement sur un contrôleur de domaine.

---

## 9.4 Autoriser l’ouverture de session

Sur le serveur :

```txt
secpol.msc
```

Chemin :

```txt
Stratégies locales
→ Attribution des droits utilisateur
	→ Autoriser l’ouverture de session locale
```

Ajouter l’utilisateur :

```txt
test
```

---

## 9.5 Forcer les stratégies de groupe

Commande :

```cmd
gpupdate /force
```

Puis refaire le test.

---

# 10. Exercice 3 – GPO dans Active Directory

## 10.1 Création de l’OU Departement

Ouvrir :

```txt
Utilisateurs et ordinateurs Active Directory
```

Créer :

```txt
OU : Departement
```

---

## 10.2 Création des utilisateurs

Créer dans l’OU :

```txt
ens1
ens2
ens3
ens4
ens5
```

Créer dans Users :

```txt
ensAdmin
```

---

# 11. Suppression du menu Exécuter

## 11.1 Création de la GPO

Dans :

```txt
Gestion de stratégie de groupe
```

Créer une GPO :

```txt
Suppression_Run
```

La lier à :

```txt
Departement
```

---

## 11.2 Paramètre de stratégie

Chemin :

```txt
Configuration utilisateur
→ Stratégies
	→ Modèles d’administration
		→ Menu Démarrer et barre des tâches
			→ Supprimer le menu Exécuter du menu Démarrer
```

Mettre :

```txt
Activé
```

---

## 11.3 Application de la GPO

Sur le client :

```cmd
gpupdate /force
```

Ouvrir une session avec :

```txt
ens1
```

Le menu Exécuter disparaît.

---

## 11.4 Pourquoi ensAdmin n’est pas impacté

L’utilisateur ensAdmin n’est pas dans l’OU Departement.

La GPO ne s’applique donc pas.

---

# 12. Application d’une GPO au conteneur Users

## Est-ce possible ?

Non, ce n'est pas possible directement. Le conteneur Users est un conteneur natif de l'Active Directory, pas une Unité d'Organisation. Il est impossible de lier une GPO à un conteneur natif. 
![[Pasted image 20260529091538.png|346]]


Les GPO s’appliquent uniquement :

- aux sites
- aux domaines
- aux unités d’organisation (OU)

---

## Solution

Créer une nouvelle OU.

Déplacer les utilisateurs dedans.

Puis appliquer la GPO à cette OU.

---

# 13. GPO pour tous sauf Departement

## Méthode

Créer une GPO au niveau du domaine.

Puis :

```txt
Blocage de l’héritage
```

ou

```txt
Filtrage de sécurité
```

sur l’OU Departement.

---

## Exemple

Créer une GPO domaine :

```txt
Suppression_Run_Global
```

Paramètre identique :

```txt
Supprimer le menu Exécuter
```

Ensuite :

```txt
Departement
→ Bloquer l’héritage
```

---

# 14. Ajouter des machines au domaine sans Administrateur

## Objectif

Permettre à Jules d’ajouter des postes au domaine.

---

## Création du compte Jules

Créer :

```txt
jules
```

---

## Modification de la stratégie

Chemin :

```txt
Configuration ordinateur
→ Paramètres Windows
	→ Paramètres de sécurité
		→ Stratégies locales
			→ Attribution des droits utilisateur
				→ Ajouter des stations au domaine
```

Ajouter :

```txt
jules
```

---

## Test

Sur un poste client :

Utiliser :

```txt
bts2526\jules
```

pour joindre le domaine.

---

# 15. Exercice 4 – Suppression d’une GPO

## Supprimer la liaison

Conséquence :

- la GPO existe toujours
- elle n’est plus appliquée
- elle peut être reliée ailleurs

---

## Supprimer la liaison et la stratégie

Conséquence :

- la GPO est supprimée définitivement
- impossible de la réutiliser

---

# 16. Exercice 5 – Planification des stratégies de groupe

# 16.1 Organisation des OU

Structure proposée :

```txt
bts2526.fr
│
├── Personnel
│   ├── Enseignants
│   └── Administratif
│
└── Etudiants
    ├── 2BTSSIO
    ├── 1BTSSIOG1
    └── 1BTSSIOG2
```

---

# 16.2 GPO interdiction changement mot de passe

Chemin :

```txt
Configuration utilisateur
→ Modèles d’administration
	→ Système
		→ Ctrl+Alt+Suppr
			→ Supprimer Modifier un mot de passe
```

Appliquer à l’OU :

```txt
Etudiants
```

---

# 16.3 Fond d’écran Mont Blanc

Chemin :

```txt
Configuration utilisateur
→ Modèles d’administration
	→ Bureau
		→ Bureau
			→ Papier peint du bureau
```

Mettre :

```txt
\\serveur\partage\montblanc.jpg
```

---

# 16.4 Restriction lecteurs réseau

Chemin :

```txt
Configuration utilisateur
→ Modèles d’administration
	→ Explorateur Windows
```

Configurer les restrictions nécessaires.

Appliquer à :

```txt
1BTSSIOG1
```

---

# 16.5 Fonds d’écran différents

## G1

```txt
automne.jpg
```

## G2

```txt
colline.jpg
```

Créer une GPO différente pour chaque OU.

---

# 16.6 Délégation de droits

## sec1

Droit :

```txt
Réinitialiser les mots de passe
```

Dans :

```txt
OU Etudiants
	→ Délégation de contrôle
```

---

## ens1

Droits :

- gérer les comptes étudiants
- créer des utilisateurs
- modifier les GPO

Utiliser :

```txt
Délégation de contrôle
```

et :

```txt
Gestion de stratégie de groupe
```

---

# 17. Exercice 6 – Script d’ouverture de session

## 17.1 Création du partage

Créer :

```txt
C:\Applications
```

Partager :

```txt
Applications
```

Autorisations :

```txt
Utilisateurs authentifiés : Lecture
```

---

## 17.2 Création du script

Créer un fichier :

```txt
mapZ.bat
```

Contenu :

```bat
net use Z: \\G7serveur1\Applications
```

---

## 17.3 Emplacement du script

Mettre le script dans :

```txt
\\bts2526.fr\SYSVOL\bts2526.fr\scripts
```

---

## 17.4 Affectation du script

Dans la GPO :

```txt
Configuration utilisateur
→ Paramètres Windows
	→ Scripts
		→ Ouverture de session
```

Ajouter :

```txt
mapZ.bat
```

---

## 17.5 Vérification

Après ouverture de session :

```txt
Z:\
```

apparaît dans l’explorateur.

---

# 18. Commandes utiles

## Réseau

```cmd
ipconfig /all
ipconfig /renew
ping 8.8.8.8
nslookup google.fr
```

---

## Active Directory

```cmd
gpupdate /force
gpresult /r
```

---

## Vérification DNS

```cmd
nslookup bts2526.fr
```

---

# 19. Captures d’écran à ajouter

Il est conseillé d’ajouter :

- configuration IP du serveur
- installation AD DS
- création du domaine
- configuration DHCP
- jonction au domaine
- création des utilisateurs
- création des OU
- configuration des GPO
- test du menu Exécuter
- script de connexion
- lecteur Z:
- résultat gpupdate

---

# 20. Conclusion

Ce TD a permis de mettre en place une infrastructure Active Directory complète dans un environnement virtualisé Proxmox.

Les principales compétences travaillées sont :

- administration Windows Server
- gestion du réseau
- DNS et DHCP
- Active Directory
- unités d’organisation
- stratégies de groupe (GPO)
- scripts d’ouverture de session
- délégation de droits

L’utilisation des GPO permet d’automatiser et de sécuriser l’administration des postes clients dans un domaine Windows.

