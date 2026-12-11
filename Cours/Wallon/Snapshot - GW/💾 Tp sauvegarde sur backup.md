Lancer MC
1- Faire une snapshot
*Voir Prodédure Snapshot LVM*


Echange de clé ssh

*Créer la clé pour l'échange de la machine de prod  a la machine de backup*
```bash
ssh-keygen -t rsa -b 4096
```
*L'ajouter dans ~/.ssh/authorized_keys du serveur backup*

Transférer la sauvegarde en ssh sur la machine backup 
```bash
dd if=/dev/debian-vg/sauvegarde status=progress | ssh root@10.4.X.X "dd of=/dev/debian-vg/srv-mc"
```

Restaurer le snapshot
*Voir Prodédure Snapshot LVM*



Script Complet d'automatisation de sauvegarde vers un srv backup :

```bash
lvcreate --name sauvegarde-$(date +%F-%H-%M) -L 2G -s /dev/debian-vg/srv-mc
dd if=/dev/debian-vg/sauvegarde | ssh root@10.4.X.X "dd of=/dev/debian-vg/sauvegarde"
ssh root@10.4.X.X "dd if=/dev.debian-vg/sauvegarde of=/dev/debian-vg/srv-mc"
```