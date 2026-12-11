# *Sur le serveur de Prod*

## 2. Echange de clé ssh

*Créer la clé pour l'échange de la machine de prod  a la machine de backup*
```bash
ssh-keygen -t ed25519
```
*L'ajouter dans ~/.ssh/authorized_keys du serveur backup*

##  Faire passer la sauvegarde sur le flux interne 

### Activer l'interface enp7s0 SRV PROD

/etc/network/interfaces
```bash
allow-hotplug enp7s0
iface enp7s0 inet static
        address 192.168.0.1/24
iface enp7s0 inet6 static
        address fd0d::1/64
```
systemctl restart networking
### Activer l'interface enp7s0 SRV BACKUP

/etc/network/interfaces
```bash
allow-hotplug enp7s0
iface enp7s0 inet static
        address 192.168.0.2/24
iface enp7s0 inet6 static
        address fd0d::2/64
```
systemctl restart networking

### *tests ping*
# *Sur le serveur de Backup*
Préparation du serveur backup

## ⛔ 2. Arrêt du service 

Avant toute restauration, il est impératif d’arrêter le service pour éviter toute corruption pour que les informations étant en ram soit enregistré dans les fichiers avant la snapshot :
```bash
systemctl stop minecraft-alice.service
```


---

## 📦 3. Démontage du système de fichiers

```
umount /srv
```

### 🔎 Pourquoi ?

Le volume doit être démonté pour permettre la fusion (merge) du snapshot.

SI message d'erreur **target is buzy** : 

```Voir les fichiers ouverts en cours dans le répertoire
lsof /srv
```


## Script Complet 
*Bien faire l'échange de clé ssh en amont*

/opt/backup.sh 

```bash
#!/bin/bash

# variable
backup="/dev/debian-vg/sauvegarde"
present="/dev/debian-vg/srv-mc"

# enleve l'ancien snapshot
lvremove $backup -y 

# créer le snapshot
lvcreate --name sauvegarde -L 2G -s $present 
# copie le snapshot à traver SSH 
dd if=$backup status=progress |ssh root@192.168.0.2 "dd of=$present"
ssh root@192.168.0.2 "cp "
```

*accorder les droits d'éxecution*
```bash
chmod 700 /opt/backup.sh
```


*essayer le script*
/opt/backup.sh 

*planifier le lancement du script dans la crontab*
```bash
crontab -e
```

# m h  dom mon dow   command
```bash
*/7 * * * * /opt/backup.sh # Toute les 15 min
```



