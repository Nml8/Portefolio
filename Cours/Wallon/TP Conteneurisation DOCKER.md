
### Lancer l'image de docker déjà présente sur la vm :

```shell
docker image ls #voir les images présente sur le système
docker pull $image #installer l'image
docker run --name alice -p 255565:25565 -d minecraft:1   #lancer l'image
docker build #créer une nouvelle image modifiée
docker exec #envoie une commande dans le docker
docker run -it $conteneurName /bin/bash
docker container ls -all # voir tout les conteneurs dont les actifs
```
! commande pour voir l'écran 
```shell
docker logs alice
```


### Etape 2, Création image mc 1.21.10

### copier le projet
cp -r /opt/tp/minecraft /opt/tp/minecraft\:1.21.10

### modifier le code de l'application
cd /opt/tp/minecraft\:1.21.10/mc

wget "https://cdn.d1.champatux.fr/server.1.21.10.jar"
mv server.1.21.10.jar server.jar 

### ensuite modifier le dockerfile 
cd /opt/tp/minecraft\:1.21.10 ; nano Dockerfile

### ensuite build
cd /opt/tp/minecraft:1.21.10 ; docker build -t minecraft:1.21.10 .

### run pour tester l'image 
docker run --name test -p 25566:25565 -d minecraft:1.21.10 

### Sauvegarder les données dans un Volume
docker run -p 25565:25565 -d --name alice -v alice:/srv/world minecraft:XXX
*enregistré dans /var/lib/docker par défaut*


docker compose logs -f
ip : 
pass : JeSuisLeBoss
docker compose up -d --build

docker attach mc-kitpvp