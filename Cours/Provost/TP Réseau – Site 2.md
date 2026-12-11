![[schemaRéseau1.drawio (1).png]]
## Contexte

Vous êtes mandatés pour déployer le réseau pour une nouvelle entité de votre entreprise Vous disposez d’un accès internet et des différents documents de formation pour vous aider dans votre tâche. Les point 1 et 2 devront être traités de manière individuelle lors des 1ère 45 minutes, les points suivants seront traités en groupe.

Ce site comprend :

- 100 utilisateurs
- 100 téléphones IP
- 30 équipements industriels
- 5 serveurs
- 5 imprimantes
- 10 commutateurs

Chaque site dispose :

- d’un **routeur**
- de **commutateurs**
- d’un **lien inter-site (WAN privé)**
- d’un **accès Internet**

---

#  1. Plan d’adressage IP

## Réseau attribué

- Réseau principal : `192.168.2.0/23` (512 adresses)
- Masque : `255.255.254.0`
- Interconnexion WAN : `172.16.0.4/30`

---

## Découpage des sous-réseaux

| Usage        | Besoin | Sous-réseau      | Masque          | Plage DHCP          | Broadcast     | Passerelle    |
| ------------ | ------ | ---------------- | --------------- | ------------------- | ------------- | ------------- |
| Utilisateurs | 100    | 192.168.2.0/25   | 255.255.255.128 | 192.168.2.10 - 126  | 192.168.2.127 | 192.168.2.1   |
| Téléphones   | 100    | 192.168.2.128/25 | 255.255.255.128 | 192.168.2.138 - 254 | 192.168.2.255 | 192.168.2.129 |
| Industriel   | 30     | 192.168.3.0/27   | 255.255.255.224 | -                   | 192.168.3.31  | 192.168.3.1   |
| Serveurs     | 5      | 192.168.3.32/29  | 255.255.255.248 | -                   | 192.168.3.39  | 192.168.3.33  |
| Imprimantes  | 5      | 192.168.3.40/29  | 255.255.255.248 | -                   | 192.168.3.47  | 192.168.3.41  |
| Admin        | 10     | 192.168.3.48/28  | 255.255.255.240 | -                   | 192.168.3.63  | 192.168.3.49  |
### Plages restantes

- `192.168.3.64 → 192.168.3.255` 

---

#  2. Schéma réseau 

##  Architecture

- 1 Routeur principal
- 10 Switchs (VLAN)
- VLANs :
    - VLAN 10 → Utilisateurs
    - VLAN 20 → Téléphones
    - VLAN 30 → Industriel
    - VLAN 40 → Serveurs
    - VLAN 50 → Imprimantes
    - VLAN 60 → Administration

##  Connexions

- Routeur ↔ Switch principal (Trunk 802.1Q)
- Switch principal ↔ autres switchs
- Routeur ↔ WAN (172.16.0.4/30)

---

#  3. Configuration de base du Routeur Cisco

```
enable  
configure terminal  
hostname R-SITE2  
banner motd # ACCES RESERVE - SITE ENTREPRISE #  
enable secret cisco  
line console 0  
password cisco  
login    
line vty 0 4  
password cisco  
login  
transport input ssh    
service password-encryption
```


---

#  4. Configuration des interfaces 

*Interface LAN
```
interface GigabitEthernet0/0  
no shutdown  
interface GigabitEthernet0/0.10  
encapsulation dot1Q 10  

ip address 192.168.2.1 255.255.255.128  
interface GigabitEthernet0/0.20  
encapsulation dot1Q 20  

ip address 192.168.2.129 255.255.255.128  
interface GigabitEthernet0/0.30  
encapsulation dot1Q 30  

ip address 192.168.3.1 255.255.255.224  
  
interface GigabitEthernet0/0.40  
encapsulation dot1Q 40  
ip address 192.168.3.33 255.255.255.248  
  
interface GigabitEthernet0/0.50  
encapsulation dot1Q 50  
ip address 192.168.3.41 255.255.255.248  
  
interface GigabitEthernet0/0.60  
encapsulation dot1Q 60  
ip address 192.168.3.49 255.255.255.240
```
*Interface WAN
```
interface GigabitEthernet0/1  
ip address 172.16.0.5 255.255.255.252  
no shutdown
```


---

#  5. Configuration des routes statiques

```
ip route 192.168.1.0 255.255.255.0 172.16.0.6  
ip route 192.168.4.0 255.255.252.0 172.16.0.6  
ip route 192.168.0.0 255.255.255.0 172.16.0.6
ip route 0.0.0.0 0.0.0.0 172.16.0.6
```


---

#  6. Configuration DHCP

##  Pool Utilisateurs

```
ip dhcp pool USERS  
network 192.168.2.0 255.255.255.128  
default-router 192.168.2.1  
dns-server 8.8.8.8 8.8.4.4
```


##  Pool Téléphones

```
ip dhcp pool VOIP  
network 192.168.2.128 255.255.255.128  
default-router 192.168.2.129  
dns-server 8.8.8.8 8.8.4.4
```

##  Exclusions

```
ip dhcp excluded-address 192.168.2.1 192.168.2.9  
ip dhcp excluded-address 192.168.2.129 192.168.2.137
```
---

#  7. SSH

- Activation SSH et désactivation Telnet:
```
ip domain-name entreprise.local  
crypto key generate rsa
transport input ssh
```

## SW1 – Switch Principal  
  
### Rôle  
- Distribution des VLANs  
- Lien avec le routeur (Trunk 802.1Q)  
- Connexion aux switchs d’accès  
  
### Configuration  

```
enable  
configure terminal  
hostname SW1

vlan 10  
vlan 20  
vlan 30  
vlan 40  
vlan 50  
vlan 60

 interface GigabitEthernet0/1  
switchport mode trunk  
switchport trunk allowed vlan 10,20,30,40,50,60  
no shutdown

interface GigabitEthernet0/2  
switchport mode trunk  
switchport trunk allowed vlan 30,40,50,60  
no shutdown
 
interface GigabitEthernet0/3  
switchport mode trunk  
switchport trunk allowed vlan 10,20  
no shutdown

```

  
---  
  
# 2. ROUTEUR VLAN USERS + VOIP (SW2 / ROUTEUR DISTRIB)

 Gère VLAN 10 et 20
```
hostname R-ACCESS  
  
interface G0/0  
no shutdown  
  
interface G0/0.10  
encapsulation dot1Q 10  
ip address 192.168.2.1 255.255.255.128  
  
interface G0/0.20  
encapsulation dot1Q 20  
ip address 192.168.2.129 255.255.255.128

```

### Lien vers routeur principal

```
interface G0/1  
ip address 192.168.2.2 255.255.255.252  
no shutdown
```

### Route par défaut

```
ip route 0.0.0.0 0.0.0.0 192.168.2.1
```


---

#  DHCP R2

```
ip dhcp pool USERS  
network 192.168.2.0 255.255.255.128  
default-router 192.168.2.1  
dns-server 8.8.8.8  
  
ip dhcp pool VOIP  
network 192.168.2.128 255.255.255.128  
default-router 192.168.2.129  
dns-server 8.8.8.8
```


---

#  3. ROUTEUR INFRA (INDUS / SERVEURS / PRINT / ADMIN)

Gère VLAN 30 → 60

```
hostname R-INFRA  
  
interface G0/0  
no shutdown  
  
interface G0/0.30  
encapsulation dot1Q 30  
ip address 192.168.3.1 255.255.255.224  
  
interface G0/0.40  
encapsulation dot1Q 40  
ip address 192.168.3.33 255.255.255.248  
  
interface G0/0.50  
encapsulation dot1Q 50  
ip address 192.168.3.41 255.255.255.248  
  
interface G0/0.60  
encapsulation dot1Q 60  
ip address 192.168.3.49 255.255.255.240
```


### Lien vers routeur principal

```
interface G0/1  
ip address 192.168.3.2 255.255.255.252  
no shutdown
```


### Route par défaut
```
ip route 0.0.0.0 0.0.0.0 192.168.3.1

```

---
