
New mdp root : rootNo

Synthèse des points critiques :

1- politique de mot de passe inexistante 
2- Compte utilisateur avec trop de droits
3- Présence d'une CVE , MAJ à faire.
4- Pas de présence de sondes
5- Système de sauvegardes sur le serveur backup trop permissif


### 1 - Politique de mot de passe

https://www.server-world.info/en/note?os=Debian_13&p=pam&f=1

Sur linux, on peux installer la librairie libpam-pwquality qui est un module PAM (Pluggable Authentication Modules)

```bash
apt install libpam-pwquality
```

Paramètres :

```bash
minlen = 10  #Minimum de charactètes requis
minclass = 4 #Dit qu'on veut et des chiffres, des charactères spéciaux, minuscule et majuscule
maxrepeat = 2 #Maximum 2 charactère identique à la suite
maxclassrepeat = 4 #Maximum 4 charactères du même type a la suite
dictcheck = 1 #Vérifie dans un dictionnaire si le mdp est connu

```

Mdp alice : qfSszp$qPVWgFKb9
### 2 - Gestion des accès utilisateurs

 *1 - Installer sftp*
```bash
apt install openssh-server
```

 *2 - Créer un groupe dédié au SFTP*
```bash
groupadd client
```
 *3 - Utiliser le compte alice existant*
On utilise directement le compte `alice` afin d'éviter de mélanger les propriétaires entre `alice` et un compte séparé `sftpalice`.

Vérifier que le compte existe :
```bash
id alice
```

 *4 - Configurer les droits du répertoire de base*
Le répertoire utilisé comme racine du chroot doit appartenir à `root` et ne doit pas être modifiable par l'utilisateur :
```bash
chown root:root /srv/mc
chmod 755 /srv/mc
```

 *5 - Configurer les droits de `/srv/mc/alice`*
Le répertoire de chroot doit lui aussi appartenir à `root` et ne doit pas être modifiable par `alice` :
```bash
chown root:root /srv/mc/alice
chmod 755 /srv/mc/alice
```

Pour permettre à `alice` d'écrire des fichiers, créer un sous-répertoire dédié à l'intérieur du chroot. Exemple :
```bash
mkdir -p /srv/mc/alice/fichiers
chown alice:alice /srv/mc/alice/fichiers
```

*6 - Modification de la configuration SSH*
Créer le fichier `/etc/ssh/sshd_config.d/alice.conf` :
```bash
Match User alice
    ChrootDirectory /srv/mc/alice
    ForceCommand internal-sftp
    X11Forwarding no
    PasswordAuthentication yes
    AllowTcpForwarding no
```

Après avoir vérifié la configuration, redémarrer le service SSH :
```bash
sshd -t
systemctl restart ssh
```

sudo systemctl restart ssh
### 3 - Mise à jour 


```
apt update
apt upgrade
```

### 4 - Installation de logiciel d'audit 


Sécurisation avec *OpenSCAP* qui est un outil d'audit et fail2ban pour éviter les attaques bruteforce : 

```bash 
sudo apt-get install -y wget gnupg apt-transport-https
#Ajout de la clé de signature du dépôt Trivy 
wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | gpg --dearmor | tee /usr/share/keyrings/trivy.gpg > /dev/null
# 3. Ajout du dépôt APT 
echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list
# 4. Mise à jour et installation de Trivy 
apt-get update 
apt-get install -y trivy
```

```
sudo apt install fail2ban 
```

Configuration fail2ban pour les tentatives de connexion ssh
```bash
[sshd] 
enabled = true 
port = ssh 
backend = systemd # Indiquer explicitement à Fail2Ban de lire les logs directement depuis systemd

# Paramètres restrictifs contre le brute force
maxretry = 3 
findtime = 10m 
bantime = 1h
```

```bash
systemctl restart fail2ban
systemctl enable fail2ban
```

### 5 - Sauvegarde

*Mise en place du serveur SFTP et de l'utilisateur utilisé sur le serveur backup*
```bash
groupadd backupuser
useradd -m -g backupuser -s /usr/sbin/nologin backupuser
chown root:root /srv/
mkdir /srv/sauvegardes
chown backupuser:backupuser /srv/sauvegardes
```

*/etc/ssh/sshd_config.d/backupuser.conf
```bash
Match Group backupuser
    ChrootDirectory /srv/
    ForceCommand internal-sftp
    X11Forwarding no
    PasswordAuthentication no
    PubkeyAuthentication yes
    AllowTcpForwarding no
```

*Echange de clé*

*Créer une paire de clés pour l'échange entre la machine de production et le serveur de sauvegarde. Le format Ed25519 est préférable ici.*
```bash
ssh-keygen -t ed25519
```

*L'ajouter dans ~/.ssh/authorized_keys de l'utilisateur backupuser du serveur backup*
```shell
mkdir -p /home/backupuser/.ssh
echo "CLE_PUBLIQUE" >> /home/backupuser/.ssh/authorized_keys
chown -R backupuser:backupuser /home/backupuser/.ssh
chmod 700 /home/backupuser/.ssh 
chmod 600 /home/backupuser/.ssh/authorized_keys
```

*Modification des lignes du script backup.sh
```bash
backupHost="10.4.251.195"
backupUser="backupuser"
pathFile="/sauvegardes/$id-$(date +%F-%H-%M).dd"
```

*Ajout de la commande qui rend les sauvegardes immuables dans la crontab*

Éditer la crontab de `root`, car la commande `chattr` nécessite les droits appropriés :
```bash
sudo crontab -e
```

Ajouter cette ligne pour appliquer l'attribut immuable chaque minute aux fichiers présents dans le répertoire de sauvegarde :
```cron
* * * * * /usr/bin/chattr \+i /srv/sauvegardes/*
```

Il n'est donc pas nécessaire de créer le script `/opt/imuability.sh`.


*Tests*
```bash
nano test.py
lsattr test.py # affichage de "-----i------" au bout d'une minute
```
![[Pasted image 20261002164858.png]]

et sur le serveur prod :
![[Pasted image 20261002164925.png]]