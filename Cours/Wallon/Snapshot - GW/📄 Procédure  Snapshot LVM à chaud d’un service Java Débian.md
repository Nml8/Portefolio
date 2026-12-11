

## 🎯 Objectif

Mettre en place une stratégie de sauvegarde rapide (“snapshot”) d’un volume logique hébergeant un service Java (ex : serveur Minecraft), puis pouvoir restaurer cet état en cas de problème.

---

## ⚙️ Prérequis

- Utilisation de **LVM (Logical Volume Manager)**
- Volume logique cible : `/dev/debian-vg/srv-mc`
- Point de montage : `/srv`
- Service géré via `systemd` (ex : `minecraft-alice.service`)
- Espace disque suffisant pour le snapshot (ici 2 Go)

---

## 🧊 1. Création du snapshot (à chaud)

Le snapshot est créé **sans arrêter le service**, ce qui permet une sauvegarde rapide.
lvs
```bash
lvcreate --name archive-$(date +%F-%H-%M) -L 64G -s /media
```


### 🔎 Explications

- `--name` : nom du snapshot avec horodatage
- `-L 2G` : taille du snapshot (limite de donnée sauvegardés entre les sauvegardes)
- `-s` : mode snapshot
- `/dev/debian-vg/srv-mc` : volume source

⚠️ **Important** : plus le système écrit de données après le snapshot, plus celui-ci consomme de l’espace.

---
# Partie restauration :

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

le fichier Bash est lancé dans le répertoire donc on peux pas le Umount

donc 
```
cd ..
```

---




## 🔁 4. Restauration du snapshot

```
lvconvert --merge /dev/debian-vg/sauvegarde-2026-02-27-15-43
```

Lister les snapshot pour connaitre le nom exacte du fichier :
```bash
lvs
```
### 🔎 Explications

- Cette commande remplace le volume original par l’état du snapshot
- La fusion se fera **au prochain montage** du volume

⚠️ Le volume logique original (`srv-mc`) sera restauré à l’état exact du snapshot.

---

## 🔗 5. Remontage du système de fichiers

```bash
mount /dev/debian-vg/srv-mc /srv/
```


---

## ▶️ 6. Redémarrage du service

```bash
systemctl start minecraft-alice.service
```


---

## ✅ Bonnes pratiques

### 🛡️ Cohérence des données

Pour un snapshot vraiment propre sur un service Java :

- Idéalement utiliser :
    - un **flush des buffers**
    - ou une commande applicative (ex : sauvegarde Minecraft)

Exemple pour Minecraft :

```bash
screen -S minecraft -X stuff "save-all\n"  
screen -S minecraft -X stuff "save-off\n"
```


Puis réactiver après snapshot :

```
screen -S minecraft -X stuff "save-on\n"
```


---

### 📏 Dimensionnement du snapshot

- Trop petit → snapshot invalide (perte)
- Recommandation :
    - 10–20% de la taille du volume si forte activité
    - sinon adapter selon les writes

---

### 🧹 Nettoyage des snapshots

Lister :

lvs

Supprimer :

lvremove /dev/debian-vg/sauvegarde-XXXX

---

## ⚠️ Points d’attention

- Un snapshot n’est **pas une sauvegarde externe**
- Si le disque tombe → snapshot perdu
- Toujours prévoir une sauvegarde distante en complément

---

## 📌 Résumé rapide

1. Créer snapshot (à chaud)
2. Stopper service
3. Démonter volume
4. Fusionner snapshot
5. Remonter volume
6. Redémarrer service

## Tips

```bash
journalctl -fu minecraft #affiche la console java de minecraft (lecture seule)
```
