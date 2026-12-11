#  1. Rôle DNS du serveur 10.0.x.200

Le serveur **10.0.x.200** joue le rôle de **serveur DNS (Domain Name Server)** dans le réseau.

 Son rôle principal :

- Traduire des **noms de domaine** (ex : `intranet.bts2526.fr`) en **adresses IP** (ex : `10.0.x.xxx`)
    
- Permettre aux machines du réseau de communiquer sans avoir à retenir des adresses IP
    

---

#  2. Fonctionnement d’un serveur DNS

Le fonctionnement repose sur une résolution hiérarchique.

##  Étapes d’une résolution DNS

1. Le client demande au serveur DNS local
    
2. Si le serveur connaît la réponse → il répond directement
    
3. Sinon, il interroge d’autres serveurs DNS :
    
    - serveurs racine (.)
        
    - serveurs de domaine (.fr)
        
    - serveurs autoritaires (bts2526.fr)
        

 Ce mécanisme est basé sur :

- une **hiérarchie mondiale**
    
- des serveurs interconnectés
    

##  Pourquoi toutes les adresses sont accessibles ?

- Les serveurs DNS sont organisés en **arborescence globale**
    
- Chaque niveau connaît le suivant
    
- Les réponses sont **mises en cache** pour accélérer les requêtes
    

 Résultat :  
Même si ton serveur local ne connaît pas une adresse, il peut la trouver via Internet.

---

#  3. Principaux enregistrements DNS

##  A (Address Record)

- Associe un **nom de domaine → adresse IPv4**
    
- Exemple :
    
    intranet.bts2526.fr → 10.0.x.10
    

---

##  PTR (Pointer Record)

- Fait l’inverse du A :  
     **adresse IP → nom de domaine**
    
- Utilisé pour :
    
    - les diagnostics réseau
        
    - certains services (mail, sécurité)
        

Exemple :

10.0.x.10 → intranet.bts2526.fr

---

##  SOA (Start Of Authority)

- Définit les informations principales de la zone DNS :
    
    - serveur DNS principal
        
    - email de l’administrateur
        
    - numéro de version (serial)
        
    - délais de rafraîchissement
        

 C’est le **point de référence** de la zone DNS

---

#  4. Accès à [http://intranet.bts2526.fr](http://intranet.bts2526.fr) depuis 10.0.200.150

##  Objectif :

Permettre à la machine **10.0.200.150** d’accéder au serveur IIS du contrôleur de domaine (DC)

---

##  Étapes :

### 1. Créer un enregistrement A

Sur le serveur DNS (10.0.x.200) :

- Zone : `bts2526.fr`
    
- Ajouter :
    

Nom : intranet  
Adresse IP : (IP du serveur DC / IIS)


---

### 2. Vérifier la configuration DNS du client

Sur la machine **10.0.200.150** :

- DNS doit pointer vers :
    

10.0.x.200

---

### 3. Tester la résolution DNS

Commande :

nslookup intranet.bts2526.fr

 Doit retourner l’IP du serveur IIS

---

### 4. Tester l’accès web

Dans le navigateur :

http://intranet.bts2526.fr

 Le serveur IIS du DC doit s’afficher