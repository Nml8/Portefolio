Machine : 
```shell
ssh -p 22 user0@2a03:5840:111:1024:50:54ff:fe4b:cefd
```
## Mise en situation :



### Utilisation de debootstrap
```shell
apt install debootstrap 

debootstrap --verbose --arch amd64 stable /srv/mc/bob/ http://ftp.fr.debian.org/debian 
``` 

```shell
chroot /srv/mc/bob/ #Mets la racinen dans le dossier du conteneur deb13
```
### Installation de openjdk-21 pour le srv minecraft

ERREUR
```Error
/proc/ is not mounted, but required for successful operation of systemd-tmpfiles. Please mount /proc/. Alternatively, consider using the --root= or --image= switches
```

![[Pasted image 20261030111026.png|368]]

Pour que le conteneur ai accès aux api pour parler avec le kernel , il faut mount les api du système hote pour y mettre sur le système conteneur
```shell
mount --bind /proc/ /srv/mc/bob/proc/
mount --bind /sys/ /srv/mc/bob/sys/
mount --bind /dev/ /srv/mc/bob/dev/
```

Entrer dans la vm : systemd-nspawn
### Utilisation de nspawn
touche "Altgr + ] + Ctrl"(x3)

pour sortir du conteneur

![[Pasted image 20261030133536.png|483]]
userland 
namespace
process init