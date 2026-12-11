

| PC0                                                         | PC1                                                       | PC2                                                       | PC3                                                        |
| ----------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------- |
| -  `IP : 192.168.0.1 /24`<br>- Passerelle : `192.168.0.254` | -`IP : 192.168.1.1 /24`<br>- Passerelle : `192.168.1.254` | -`IP : 192.168.2.1 /24`<br>- Passerelle : `192.168.2.254` | - `IP : 192.168.3.1 /24`<br>- Passerelle : `192.168.3.254` |

## ROUTER

### Routeur 0

**CONFIG :**
```bash
conf t

ip route 192.168.1.0 255.255.255.0 10.0.0.2
ip route 192.168.2.0 255.255.255.0 10.0.0.2
ip route 192.168.3.0 255.255.255.0 10.0.0.13

end
write mem
```

**VERIF :**
![[Pasted image 20260318155045.png]]
### Routeur 1

**CONFIG :**
```bash
conf t
ip route 192.168.0.0 255.255.255.0 10.0.0.1
ip route 192.168.2.0 255.255.255.0 10.0.0.6
ip route 192.168.3.0 255.255.255.0 10.0.0.6

end
write mem
```

**VERIF :**
![[Pasted image 20260318155732.png]]
### Routeur 2

**CONFIG :**
```bash
conf t

ip route 192.168.0.0 255.255.255.0 10.0.0.5
ip route 192.168.1.0 255.255.255.0 10.0.0.5
ip route 192.168.3.0 255.255.255.0 10.0.0.10

end
write mem

```


**VERIF :**
![[Pasted image 20260318155819.png]]
### Routeur 3

**CONFIG :**
```bash
conf t

ip route 192.168.0.0 255.255.255.0 10.0.0.14
ip route 192.168.1.0 255.255.255.0 10.0.0.14
ip route 192.168.2.0 255.255.255.0 10.0.0.9

end
write mem
```

**VERIF :**
![[Pasted image 20260318155906.png]]


# 2. Ajouter les Loopback sur chaque routeur

*Sur chaque routeur :*

###  Routeur 0

```bash
interface loopback0  
ip address 172.16.0.0 255.255.255.255
```


###  Routeur 1
```bash
interface loopback0  
ip address 172.16.0.1 255.255.255.255
````


### Routeur 2
```bash
interface loopback0  
ip address 172.16.0.2 255.255.255.255
```


### Routeur 3
```bash
interface loopback0  
ip address 172.16.0.1 255.255.255.255
```

# 3. Supprimer les routes statiques

Sur chaque routeur :
```bash
no ip route {ip}
```

# 4.Configuration OSPF
### Routeur R0
```bash
router ospf 1  
router-id 1.1.1.1  
  
network 192.168.0.0 0.0.0.255 area 0  
network 10.0.0.0 0.0.0.3 area 0  
network 10.0.0.12 0.0.0.3 area 0  
network 192.0.2.0 0.0.0.255 area 0  
network 172.16.0.0 0.0.0.0 area 0

```
![[Pasted image 20260318164507.png]]
---

### Routeur R1
```bash
router ospf 1  
router-id 2.2.2.2  
  
network 192.168.1.0 0.0.0.255 area 0  
network 10.0.0.0 0.0.0.3 area 0  
network 10.0.0.4 0.0.0.3 area 0  
network 192.0.2.0 0.0.0.255 area 0  
network 172.16.0.1 0.0.0.0 area 0
```

![[Pasted image 20260318164536.png]]
---

### Routeur R2
```bash
router ospf 1  
router-id 3.3.3.3  
  
network 192.168.2.0 0.0.0.255 area 0  
network 10.0.0.4 0.0.0.3 area 0  
network 10.0.0.8 0.0.0.3 area 0  
network 192.0.2.0 0.0.0.255 area 0  
network 172.16.0.2 0.0.0.0 area 0

```
![[Pasted image 20260318164608.png]]

---

### Routeur R3
```bash
router ospf 1  
router-id 4.4.4.4  
  
network 192.168.3.0 0.0.0.255 area 0  
network 10.0.0.8 0.0.0.3 area 0  
network 10.0.0.12 0.0.0.3 area 0  
network 192.0.2.0 0.0.0.255 area 0  
network 172.16.0.3 0.0.0.0 area 0
```
![[Pasted image 20260318164637.png]]
# 5. Vérification OSPF

### Voir voisins
```bash
show ip ospf neighbor
```

---

### Voir la table de routage
```bash
show ip route
```

# 6. Questions

1. il faut ajouter 8 routes statiques
2. Sur le nouveau routeur il faut rajouter deux commandes :
```bash
router ospf 1  
network 192.0.2.0 0.0.0.255 area 0  
network LAN1 ...  
network LAN2 ...
```
