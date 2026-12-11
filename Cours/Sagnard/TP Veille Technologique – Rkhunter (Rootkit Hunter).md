## 1. RootKit

### 1.1. C'est quoi ?

Un **rootkit** est un type de **logiciel malveillant** conçu pour **s’infiltrer dans un système informatique** (ordinateur, serveur, réseau) et **rester caché** tout en **donnant un accès total** à un attaquant. Son nom vient de l’anglais :

- **« root »** : le super-utilisateur (administrateur) sous Linux/Unix, qui a tous les droits sur le système.
- **« kit »** : un ensemble d’outils prêts à l’emploi.

**En gros** : C’est une **boîte à outils** que les hackers utilisent pour **prendre le contrôle d’un système** sans se faire repérer.

### 1.2. Comment il fonctionne ?

**Modification des binaires système**
Exemples :

- `ls` → ne montre pas certains fichiers
- `ps` → ne montre pas certains processus
- `netstat` → cache des connexions réseau

L’utilisateur pense que tout est normal.

**Hooking (interception système)**
Le rootkit intercepte des appels système (syscalls) comme :

- `open()`
- `read()`
- `readdir()`

👉 Il filtre les informations avant qu’elles ne soient affichées.

**Injection dans le noyau (Kernel)**
Certains rootkits s’installent directement dans le **kernel Linux** :

- Modules noyau (LKM – Loadable Kernel Modules)
- Accès total au système

👉 Très difficile à détecter

**Persistance**
Le rootkit s’assure de survivre à un redémarrage :

- modification de scripts de démarrage (`/etc/rc.local`)
- ajout de services
- modification de crontab

### 1.3. Plusieurs Types de RootKits

**🖥️ Rootkits utilisateur (Userland)**

- Fonctionnent dans l’espace utilisateur
- Modifient des programmes classiques
- ✔️ plus faciles à détecter

**⚙️ Rootkits noyau (Kernel rootkits)**

- Fonctionnent dans le noyau
- Accès total à la machine
- ❌ très difficiles à détecter

**💾 Rootkits firmware / bootkits**

- Infectent :
    - BIOS / UEFI
    - bootloader
- ✔️ survivent même à une réinstallation système

**🌐 Rootkits réseau**

- Manipulent le trafic réseau
- Redirection ou espionnage

### 1.4 Comment s'en protéger ?

**Mises à jour** : Les systèmes et logiciels doivent être à jour pour corriger et limiter les failles exploitées par les rootkits.

**Surveillance** : Analyser les anomalies avec des outils comme **SIEM** (Security Information and Event Management).

**Détection avancée** : Utiliser des outils comme **EDR** (Endpoint Detection and Response) ou des **scanners de rootkits** (ex : RKHunter). 

---
## 2. RKHunter
### 2.1 C'est quoi ?

RKHunter (Rootkit Hunter) est un outil open source, gratuit, disponible sous licence GPL. Créé en 2003 par Michael Boelen, il est aujourd'hui maintenu par la communauté et largement utilisé dans les environnements Linux professionnels.

### 2.2 Comment il fonctionne ?

**Rkhunter (Rootkit Hunter)** est un outil de sécurité **open source** sous Linux permettant de détecter :

- Rootkits
- Backdoors (portes dérobées)
- Fichiers malveillants
- Anomalies système

👉 Il fonctionne en **audit (scan)** et non en protection active. Ce n'est pas un antivirus temps réel. Il analyse, détecte, et alerte, il ne bloque pas.

#### 2.3 Fonctionnement technique :

**🔐 Vérification d’intégrité des fichiers**

- Calcul de **hash cryptographiques** (SHA-1, SHA-256)
- Comparaison avec des empreintes de référence
- Détection de modifications suspectes

⚠️ Anciennement MD5 (vulnérable aux collisions démontrées en 2004)

**📚 Base de signatures**

- Base de données de **>350 rootkits connus**
- Comparaison avec fichiers présents sur le système

**📁 Analyse du système de fichiers**

- Détection de :
    - fichiers cachés
    - permissions anormales
    - répertoires suspects (ex: `/dev/.udev`)

**⚡ Analyse des processus et ports**

- Identification de :
    - processus cachés
    - ports réseau suspects
    - services anormaux

**🔍 Analyse des fichiers critiques**

Exemples :

- `/etc/passwd`
- `/etc/shadow`
- `~/.ssh/authorized_keys`

👉 Permet de détecter des accès non autorisés

#### 2.4  Ce qu'il vérifie concrètement :

•	Présence de **fichiers connus** appartenant à des rootkits (noms, emplacements)
•	Vérification des **commandes système de base** (ls, ps, find, grep, etc.) pour détecter d'éventuelles substitutions
•	Contrôle des **bibliothèques système partagées** (.so)
•	Analyse des **répertoires temporaires** (/tmp, /var/tmp) souvent utilisés par les malwares
•	Vérification de la **cohérence du fichier** /etc/passwd (utilisateurs suspects)
•	Détection de **modules noyau chargés** non attendus
•	Vérification des **interfaces réseau** en mode promiscuous (capture de trafic non autorisée)
•	Scan des **clés SSH** autorisées

#### 2.5  Les limites de RKHunter :

- **Faux positifs :** rkhunter peut signaler des fichiers légitimes comme suspects, notamment après des mises à jour système. Ces alertes doivent être vérifiées manuellement.

- **Rootkits inconnus :** Si un rootkit n'est pas référencé dans la base de données, rkhunter ne le détectera pas forcément.

- **Pas de protection temps réel :** rkhunter analyse, mais n'empêche pas une infection. Un système déjà compromis peut tromper rkhunter si le rootkit est suffisamment avancé.

- **Nécessite un système sain en référence :** Les hashs de référence doivent être créés sur un système propre. Si rkhunter est initialisé après une compromission, les fichiers corrompus seront considérés comme légitimes.

---

## 3. Mise en place

#### 3.1. Installation

**Sur Debian / Ubuntu**
```bash
sudo apt update
sudo apt install rkhunter -y`
```

**Installation manuelle (toutes distributions Linux uniquement)**
```bash
wget https://sourceforge.net/projects/rkhunter/files/rkhunter/1.4.6/rkhunter-1.4.6.tar.gz
tar -xzf rkhunter-1.4.6.tar.gz
cd rkhunter-1.4.6
sudo ./installer.sh --install
```

#### 3.2. Première configuration
Avant d'effectuer un premier scan, il est indispensable d'initialiser la base de données de référence des fichiers système. Cette étape doit être réalisée sur un système que l'on considère sain.

**Vérification de la version**
```bash
sudo rkhunter --versioncheck
```

**Mise à jour de la base de données de signatures**
```bash
sudo rkhunter --update
```

**Initialisation des propriétés des fichiers système (empreintes de référence)**
```bash
sudo rkhunter --propupd
```

**📂 Fichiers principaux**

- `/etc/default/rkhunter` → paramètres système et automatisation
- `/etc/rkhunter.conf` → configuration principale

Pour gérer les faux positifs, la liste blanche de scripts, l'intégration avec le gestionnaire de paquets, les mises à jour automatique après upgrade et paramètres avancés...

Quelques paramètres :
`UPDATE_MIRRORS=1`
- Active les mises à jour automatiques des miroirs.
`DB_UPDATE=1`
- Permet de mettre à jour la base de données utilisée pour les vérifications.
`ALLOWHIDDENDIR=/chemin/vers/repertoire`
- Autorise un répertoire caché spécifique (exemple : /etc/.java).
`ALLOWHIDDENFILE=/chemin/vers/fichier`
- Autorise un fichier caché spécifique (exemple : /etc/.myconfig).
`SCRIPTWHITELIST=/chemin/vers/script`
- Ajoute un script à la liste blanche pour éviter les alertes (exemple : /usr/bin/which).
`DISABLE_TESTS=<liste_de_tests>`
- Désactive certains tests spécifiques, comme suspscan (analyse des fichiers suspects).
`PORT_WHITELIST="22 80 443"`
- Spécifie les ports réseau à autoriser, pour éviter des avertissements inutiles.
`ALLOW_SSH_ROOT_USER=0`
- Signale si l’utilisateur root est autorisé à se connecter via SSH.
`ALLOW_SSH_PROT_V1=0`
- Désactive les alertes si le protocole SSH v1 est utilisé.

#### 3.3. Utilisation

**🛡️ Scan complet avec rapport dans le terminal**
```bash
sudo rkhunter --checkall
```

**Scan non interactif (pour automatisation)**
```bash
sudo rkhunter --check --sk
```

**📋 Liste des tests**
```bash
sudo rkhunter --list
```

**Consulter le rapport complet**
```bash
sudo cat /var/log/rkhunter.log
```

#### 3.4. Exemple

Dans cet exemple nous allons montrer les vulnérabilités qui changent en fonction de lorsqu'on rend tous les fichiers ou dossiers accessible en lecture, écriture et exécution à tous les utilisateurs.

Au départ :
![[Pasted image 20260428143443.png]]
![[Pasted image 20260428144505.png]]

Commande à entrer :
```bash
root@caterham:/# chmod -R 777 /
```
extrait de rendu (23444 lignes totales) :
```bash
chmod: modification des droits de '/proc/fs/nfsd': Opération non permise
chmod: modification des droits de '/proc/sys': Opération non permise
chmod: modification des droits de '/proc/sys/abi': Opération non permise
chmod: modification des droits de '/proc/sys/abi/vsyscall32': Opération non permise
chmod: modification des droits de '/proc/sys/crypto': Opération non permise
chmod: modification des droits de '/proc/sys/crypto/fips_enabled': Opération non permise
chmod: modification des droits de '/proc/sys/crypto/fips_name': Opération non permise
chmod: modification des droits de '/proc/sys/crypto/fips_version': Opération non permise
chmod: modification des droits de '/proc/sys/debug': Opération non permise
chmod: modification des droits de '/proc/sys/debug/exception-trace': Opération non permise
chmod: modification des droits de '/proc/sys/debug/kprobes-optimization': Opération non permise
chmod: modification des droits de '/proc/sys/dev': Opération non permise
chmod: modification des droits de '/proc/sys/dev/hpet': Opération non permise
chmod: modification des droits de '/proc/sys/dev/hpet/max-user-freq': Opération non permise
chmod: modification des droits de '/proc/sys/dev/mac_hid': Opération non permise
```

Après:
![[Pasted image 20260428143815.png]]
![[Pasted image 20260428143825.png]]

#### 3.5. Automatisation via CRON

Pour une surveillance continue, il est recommandé d'automatiser les scans via cron, le planificateur de tâches Linux.

**Éditer la crontab**
```bash
sudo crontab -e
```

**Ajouter un scan quotidien à 3h du matin avec envoi de rapport par email**
```bash
0 3 * * * /usr/bin/rkhunter --check --sk --report-warnings-only | mail -s "[rkhunter] Rapport quotidien - $(hostname)" admin@domaine.fr
```

Cette ligne de configuration effectue un scan automatique chaque nuit à 3h00, sans interaction humaine, et envoie uniquement les avertissements à l'adresse email de l'administrateur.

---
## 4. Conclusion et bonnes pratiques

#### 4.1. Conclusion
Rkhunter est :

✔️ Simple à mettre en place  
✔️ Efficace pour audit ponctuel  
✔️ Léger et peu coûteux

Mais :

❌ Pas suffisant seul  
❌ Pas temps réel  
❌ Dépend des signatures

👉 **Outil complémentaire dans une stratégie de sécurité globale**

Pour une DSI, l'intégration de rkhunter dans le parc Linux représente un investissement minimal (open source, léger, spécifique) pour un gain de visibilité significatif sur l'état de santé des machines et serveurs. Il ne remplace pas une politique de sécurité globale, mais en constitue un élément solide, mature et recommandé par les nombreux standards.

#### 4.2.  RKHunter dans une stratégie de défense en profondeur

RKHunter ne doit pas être utilisé seul. Il s'intègre dans une stratégie de sécurité multicouche :

- **AIDE (Advanced Intrusion Detection Environment) :** Contrôle d'intégrité des fichiers, complémentaire à RKHunter

- **Lynis :** Audit de sécurité global du système Linux

- **auditd :** Journalisation des événements système en temps réel

- **fail2ban :** Blocage automatique des tentatives d'intrusion par force brute

- **SIEM (Splunk, Graylog, ELK) :** Centralisation et corrélation des alertes


#### 4.3.  Risques liés à l'absence de RKHunter

Ne pas disposer d'un outil de détection de rootkits expose l'organisation aux risques suivants :

- **Compromission silencieuse prolongée :** Un attaquant peut maintenir un accès persistant pendant des mois sans être détecté.

- **Vol de données :** Credentials, données clients, propriété intellectuelle — tout ce qui transite par le serveur peut être exfiltré.

- **Utilisation malveillante de l'infrastructure :** Le serveur peut devenir un relais pour des attaques tierces, exposant l'organisation à des poursuites légales.

- **Non-conformité réglementaire :** Le RGPD, la directive NIS2, et les référentiels ISO 27001 imposent des mesures de surveillance des systèmes. L'absence de contrôles peut entraîner des sanctions.


#### 4.4.  Risques liés à l'implémentation de RKHunter

|                                                    |                 |            |                                                                                         |
| -------------------------------------------------- | --------------- | ---------- | --------------------------------------------------------------------------------------- |
| **Risque**                                         | **Probabilité** | **Impact** | **Mesure de mitigation**                                                                |
| Faux positifs après mises à jour système           | **Élevé**       | **Moyen**  | Toujours exécuter --propupd après chaque mise à jour majeure, mais cela reste patchable |
| Initialisation sur système déjà compromis          | **Faible**      | **Élevé**  | Vérifier l'intégrité du système avant la première --propupd (depuis un live CD)         |
| Scan en heure de pointe impactant les performances | **Moyen**       | **Faible** | Planifier les scans en dehors des heures de production (nuit)                           |
| Alertes non traitées (fatigue d'alerte)            | **Moyen**       | **Élevé**  | Mettre en place une procédure de traitement des alertes avec responsable identifié      |
| Rootkit contournant rkhunter                       | **Faible**      | **Élevé**  | Ne pas utiliser rkhunter seul, le combiner avec d'autres outils (AIDE, auditd, Lynis)   |

#### 4.5. Les alternatives à RKHunter

| Outil                          | Type            | Objectif principal           | Méthode                           | Points forts                                                                                                                                                                                                                              | Limites                                                                                                                                                                                         |
| ------------------------------ | --------------- | ---------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **chkrootkit**                 | Scanner rootkit | Détection de rootkits connus | Scripts + tests système           | Léger, simple, rapide                                                                                                                                                                                                                     | Moins maintenu, signatures limitées ([Linux Security Expert](https://linuxsecurity.expert/tools/ossec/alternatives/?utm_source=chatgpt.com "OSSEC alternatives - Linux Security Expert"))       |
| **OSSEC**                      | HIDS            | Détection d’intrusion + logs | Analyse logs + intégrité fichiers | Temps réel, alertes centralisées                                                                                                                                                                                                          | Plus complexe à déployer ([Linux Security Expert](https://linuxsecurity.expert/tools/ossec/alternatives/?utm_source=chatgpt.com "OSSEC alternatives - Linux Security Expert"))                  |
| **Samhain**                    | HIDS            | Intégrité + rootkits         | Monitoring fichiers + logs        | Mode centralisé, complet                                                                                                                                                                                                                  | Config lourde                                                                                                                                                                                   |
| **ClamAV**                     | Antivirus       | Malware général              | Signatures (hash, patterns)       | Large base malware                                                                                                                                                                                                                        | Pas spécialisé rootkits ([Linux Security Expert](https://linuxsecurity.expert/tools/rootkit-hunter/alternatives/?utm_source=chatgpt.com "Rootkit Hunter alternatives - Linux Security Expert")) |
| **LMD (Linux Malware Detect)** | Malware scanner | Malware serveur (web, etc.)  | Hash MD5 + signatures             | Bon pour serveurs web                                                                                                                                                                                                                     | Moins orienté rootkits ([Linux Security Expert](https://linuxsecurity.expert/tools/clamav/alternatives/?utm_source=chatgpt.com "ClamAV alternatives - Linux Security Expert"))                  |
| **Snort**                      | NIDS/IPS        | Détection réseau             | Analyse trafic                    | Détection attaques réseau                                                                                                                                                                                                                 | Pas local (rootkits) ([Linux Security Expert](https://linuxsecurity.expert/tools/ossec/alternatives/?utm_source=chatgpt.com "OSSEC alternatives - Linux Security Expert"))                      |
Ils ont chacun différentes caractéristiques, ce qui les différencient les uns des autres, mais il ne faut pas oublier qu'ils sont tous utiles dans des cas spécifiques et différents. Ils peuvent tout également être complémentaires.

---

## 5. Sources et références

- Site officiel rkhunter : http://rkhunter.sourceforge.net/
- Documentation Debian : https://packages.debian.org/rkhunter
- ANSSI - Guide de configuration d'un système GNU/Linux
- CIS Benchmarks for Linux
- NIST SP 800-123 - Guide to General Server Security
- Michael Boelen - rootkit.nl (auteur original de rkhunter)
- Wikipédia

---

Célyan MICOL, Noa MOUALOUI et Jordan PONCET - BTS SIO 1re année