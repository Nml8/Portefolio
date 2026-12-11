## *Serveur WEB*
Installation des services et configuration pour la partie web :
```bash
apt install apache2
apt install php
```

Création du Vhost Apache :
```sites-enable
<VirtualHost *:80>
        DocumentRoot /var/www/html/partage.php
        ErrorLog ${APACHE_LOG_DIR}/error.log
        CustomLog ${APACHE_LOG_DIR}/access.log combined

</VirtualHost>
```

Pour ce TP j'ai choisis d'utiliser PHP pour l'aspect visuel et technique 
![[Pasted image 20260428104212.png|697]]

![[Pasted image 20260428104235.png]]

Installer le service nfs-common :
```bash
apt install nfs-common
```

Configuration du fstab :
```bash
10.4.236.139:/partage /var/www/html nfs defaults,_netdev 0 0
```


## *Serveur NFS*

Création du répertoire
```bash
cd /
mkdir partage
```

Mettre les bons droits :
```bash
chown -R www-data:www-data /partage
chmod -R 755 /partage
```

Configuration du exports :
```bash
/partage 10.4.236.157/32(rw,sync,no_subtree_check) #Autorisation de l'addresse IP du serveur Web
```

Activer la conf :
```bash
exportfs -ra
```

Relancer le service :
```bash
systemctl restart nfs-server.service
```

## *Serveur WEB*

Faire le point de montage :
```bash
mount -t nfs 10.4.236.139:/partage /var/www/html
```

Capture df -h :
![[Pasted image 20260428111700.png]]

### *Définitions :*

- **`defaults`** : applique les options de montage standard (lecture/écriture, exécution, montage automatique, etc.).
- **`_netdev`** : indique que le montage dépend du réseau pour éviter un échec au démarrage si le réseau n’est pas encore disponible.

- **`rw`** : autorise les clients à lire et écrire dans le partage NFS.
- **`sync`** : garantit que les écritures sont enregistrées immédiatement sur le disque pour éviter la perte de données.
- **`no_subtree_check`** : désactive la vérification des sous-répertoires pour améliorer les performances et éviter certains bugs de permissions.
