
## 📁Server NFS :
##### server nfs
Microbe : ssh -p 22 user0@10.4.253.185
mot de passe = P@ssw0rd

mises à jours système :
su -
P@ssw0rd

apt update && apt upgrade
apt install rsync -y


## 🖥️Server BKP :
###### server bkp
Microbe : ssh -p 22 user0@10.4.253.186
mot de passe = P@ssw0rd

mises à jours système :
su -
P@ssw0rd

apt update && apt upgrade
apt install rsync -y


Accès SSH : (📁Server NFS & 🖥️Server BKP)
créer la clé ssh
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519

regarder la clé ssh et la copié :
cat ~/.ssh/id_ed25519.pub

dans l'autre server, collé la clé .pub :
cd /root/.ssh
nano authorized_keys


## 🖥️Server BKP :
#### 1. Script de sauvegarde

mkdir /opt/script/
nano /opt/script/backup.sh
#!/bin/bash

# date du jour
DATE=$(date +"%d-%m-%Y-%H-%M")

# dossiers
TMP="/tmp/backup_nfs"
DEST="/backup"
LOG="/backup/backup.log"

# création du dossier temporaire
mkdir -p $TMP

# récupération des fichiers du serveur NFS
rsync -az --bwlimit=12500 root@10.4.253.185:/srv/mc/alice/logs/ $TMP >> $LOG 2>&1

# compression en tar.gz
tar -czf $DEST/backup_nfs_$DATE.tar.gz $TMP >> $LOG 2>&1

# suppression du dossier temporaire
rm -rf $TMP

# suppression des sauvegardes de plus de 10 minutes
find $DEST -name "*.tar.gz" -mmin +10 -delete >> $LOG 2>&1

Permissions : chmod 700 /opt/script/backup.sh et chown root:root /opt/script/backup.sh

#### 2. Configuration Logrotate

dans /etc/logrotate.d/backup :
/backup/backup.log {
    daily
    rotate 20
    compress
    delaycompress
    missingok
    notifempty
    create 0644 root root
    dateext
    dateformat -%Y%m%d
    maxage 20
}


#### 3. Tâche Cron

dans /etc/crontab:
* * * * *   root    bash /opt/script/backup.sh


pour voir les logs de cron : journalctl -fu cron