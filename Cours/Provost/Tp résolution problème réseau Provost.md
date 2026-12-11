
### Topologie du réseau

*PC0*
```bash
IP 192.168.1.10
MASQUE 255.255.255.0
PASSERELLE 192.168.1.1
```
*PC1*
```bash
IP 192.168.1.11
MASQUE 255.255.255.0
PASSERELLE 192.168.1.1
```
*PC2*
```bash
IP 192.168.3.10
MASQUE 255.255.255.0
PASSERELLE 192.168.3.1
```
*PC3*
```bash
IP 192.168.3.11
MASQUE 255.255.255.0
PASSERELLE 192.168.3.1
```

*Routeur 0*
```bash
GigaEthernet0/0
192.168.1.1 255.255.255.0 
GigaEthernet0/1
192.168.2.1 255.255.255.0 
```
*Routeur 1*
```bash
GigaEthernet0/0
192.168.2.2 255.255.255.0 
GigaEthernet0/1
192.168.3.1 255.255.255.0
```
![[Pasted image 20260325154441.png]]
### Scénario
Un réseau d'entreprise rencontre des problèmes de connectivité et de performance. Votre mission est d'identifier les anomalies, de les corriger, et de rétablir la communication entre tous les équipements.
### Reconnaissance du problème
1. Dans un premier temps , on regarde sur les réseaux si un lien est manquant.
		*Dans notre situation ce n'est pas le cas. >> RAS Couche 1 OSI*

2. On va alors effectuer les pings des machines entre elles puis vérifier leurs configuration (ipconfig)
![[Pasted image 20260325142914.png|481]]
*Ici, on vois que les posts en questions n'ont pas d'adresse ip attribués.*

### On va se focus dans le réseau *192.168.1.0 255.255.255.0*

! *Après avoir attribué les adresse ip, on remarque que les pings ne partent toujours pas.* !

 3. On va alors poser un sniffer pour analyser les packet réseau pour essayer d'intercepter les requêtes icmp

![[Pasted image 20260325142710.png]]
*Ici, on voit une boucle ARP dans le réseau.*

4. On va donc aller vérifier que le spanning-tree protocol (protection contre les boucles réseau) est bien activé sur tous les switchs :
![[Pasted image 20260325143655.png]]
*Pour tous les switchs on remarque la ligne*
```bash
no spanning-tree vlan 1
```
*Ce qui veux dire que le spanning-tree est désactivé.*

5. On va donc réactiver le spanning-tree sur les switchs 
```bash
spanning-tree vlan 1
```

#### Tests
6. On peux alors tester les pings dans notre réseau pour pc 0 et pc 1 >> *OK*
```bash
ping 192.168.1.1 #passerelle
ping 192.168.1.X # autre pc
```

### Maintenant nous allons dépanner le réseau *192.168.3.0 255.255.255.0*

7. On effectue des pings entre les machines
![[Pasted image 20260325145301.png]]
*Les machines ping bien leurs passerelles et les machines entre elles*
! *Mais pas les passerelles distantes ni les pc distants.* ! 

8. On va donc aller voir les configurations des routeurs : 

*Sur le routeur 192.168.3.1 on peux voir qu'il y a une incohérence d'ip sur l'interface Gig 0/0*
![[Pasted image 20260325151447.png]]
*L'adresse configuré est 192.168.1.2 alors que l'inter réseau est 192.168.2.0*

9. On corrige alors cela :

![[Pasted image 20260325151556.png]]
*De plus, lors qu'on descend dans la configuration on ne voit pas de route static ce qui empêche le réseau 192.168.3.0 de communiquer avec le réseau 192.168.1.0*

10. On doit donc configurer la route static :
```bash
ip route 192.168.1.0 255.255.255.0 192.168.2.1
```
11. Ensuite on regarde la configuration du routeur du réseau 1 :
![[Pasted image 20260325152259.png]]
*Ici on voit que les interfaces sont bien configurés cependant il n'y a pas de routes non plus sur ce routeur.*
12. On doit alors configurer la route static :
```bash
ip route 192.168.3.0 255.255.255.0 192.168.2.2
```

### Tests 

13. En effectuant les pings entre les machine des différents réseaux on peux voir qu'elles peuvent bien communiquer >> *Réseau OK*

### Tests Supplémentaire
On peux analyser les pings et  des tracerts pour voir si les temps de réponses sont correcte et si les liens utilisés sont bons.

- *Tout les pings entre les réseaux ne dépassent pas les 8ms donc pas d'optimisations* 
- *Les routes utilisés sont les bonnes*