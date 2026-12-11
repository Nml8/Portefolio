
![[stockage.png]]

Commandes Linux 
```
lsblk  #afficher les partitions sous forme d'un tree
lvcreate #crée une partition
fdisk /dev/vda # rentre dans l'outil de gestion des partitions
mkfs.xfs /dev/vda3 #crée un Système de fichier (XFS) pour la nouvelle partition
mount /dev/vda3 /srv # monte la partition sur le dossier /srv
```


![[Pasted image 20260227144018.png|568]]

![[Pasted image 20260227144334.png]]

