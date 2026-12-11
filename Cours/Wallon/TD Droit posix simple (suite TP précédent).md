### TD Droit posix simple (suite TP précédent)
file:///C:/Users/naylec/Desktop/cours/bts/sisr/mr.wallon/consignes_posix.pdf
depuis, victime (VM :_libellule_ OS: _hacksio1-2026-patched_) :
```bash
ssh -p 22 user0@10.4.249.193
```

nouveau mot de passe : `K9@vR4#xT2$mQ8!nL6&zP3*wH7@cF5#jB1!yD9%kS4`

Créer le dossier : ``/srv/mc/client``
```bash
su -
P@ssw0rd
mkdir /srv/mc/client
```
ainsi que les autres :
```bash
mkdir alice backup_local boites_a_idees dylan ressources
```

Créer les utilisateurs : 
```bash
useradd antoine 
useradd tic
useradd tac
```

Créer le group staff :
```bash
groupadd staff_members
```

Créer le sgroupe McUser : 
```bash
groupadd McUser
```

Ajouter Tic & Tac a staff :
```bash
usermod -aG staff_members tic
usermod -aG staff_members tac
```

Mettre les droits sur les fichiers :
```bash
chown alice:alice alice
chmod 770 alice

chown sauvegarde:staff_members backup_local
chmod 755 backup_local

chown root:McUser boites_a_idees
chmod 730 boites_a_idees

chown dylan:dylan dylan
chmod 770 dylan

chown root:staff_members ressources
chmod 775 ressources
```

le prof a remis ca sur discord :
```bash
root@debian:/srv/mc/client# ls -l ; tree . ; for i in {alice,dylan,antoine,tic,tac,sauvegarde}; do id $i ; done
total 0
drwxrwx--- 1 alice      alice     64  9 oct.  00:29 alice
drwxr-x--- 1 sauvegarde staffgrp 112  9 oct.  00:30 backup_local
drwx-wx--- 1 root       mcUser    38  9 oct.  00:27 boites_a_idees
drwxrwx--- 1 dylan      dylan     42  9 oct.  00:31 dylan
drwxrwxr-x 1 root       staffgrp  68  9 oct.  00:31 ressources
.
├── alice
│   └── données_personnelles_d'alice...
├── backup_local
│   ├── sauvegarde1
│   ├── sauvegarde2
│   ├── sauvegarde3
│   ├── sauvegarde4
│   └── sauvegarde48
├── boites_a_idees
│   └── proposition_d'alice
├── dylan
│   ├── données_de_dylan
│   └── test
└── ressources
    ├── kitpress.zip
    └── modding_guidelines.pdf

6 directories, 11 files
uid=999(alice) gid=996(alice) groupes=996(alice),1007(mcUser)
uid=1001(dylan) gid=1001(dylan) groupes=1001(dylan),1007(mcUser)
uid=1002(antoine) gid=1002(antoine) groupes=1002(antoine),996(alice)
uid=1003(tic) gid=1003(tic) groupes=1003(tic),996(alice),1001(dylan),1005(staffgrp),1007(mcUser)
uid=1004(tac) gid=1004(tac) groupes=1004(tac),996(alice),1001(dylan),1005(staffgrp),1007(mcUser)
uid=1005(sauvegarde) gid=1006(sauvegarde) groupes=1006(sauvegarde),996(alice),1001(dylan)
```

