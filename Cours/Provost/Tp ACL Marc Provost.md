

- **Réseau 1 :**
	- Mettre en place le réseau 
		1. Configurer les ip sur les PC avec les passerelles 
		2. Mettre les ip sur les interfaces GigabitEthernet0/0/1 et  GigabitEthernet0/0/0
		3. Puis mettre l'ip de la passerelle du pc2 sur l'interface Vlan 1.
```bash
	en
	conf t
	interface gigabitEthernet 0/0/0
	ip address 10.1.1.254 255.255.255.0
	exit
	interface gigabitEthernet 0/0/1
	ip address 10.1.2.254 255.255.255.0
	exit
	interface gigabitEthernet Vlan 1
	ip address 10.1.3.254 255.255.255.0
	no shutdown
	exit
	exit
	write memory
```

- 
	- Configurer les ACL

```bash
en
conf t
access-list 1 deny 10.1.2.0 0.0.0.255  
access-list 1 permit 10.1.3.0 0.0.0.255  
interface gigabitEthernet 0/0/1  
ip access-group 1 out
exit
exit
write memory
```

- **Réseau 2 :**
	- Mettre en place le réseau : 
		1. Configurer les ip sur les PC avec les passerelles 
		2. Mettre les ip sur les interfaces GigabitEthernet0/0/1 et  GigabitEthernet0/0/0
		3. Puis mettre l'ip de la passerelle du pc2 sur l'interface Vlan 1.

```bash
	en
	conf t
	interface gigabitEthernet 0/0/0
	ip address 10.1.1.254 255.255.255.0
	exit
	interface gigabitEthernet 0/0/1
	ip address 10.1.2.254 255.255.255.0
	exit
	interface gigabitEthernet Vlan 1
	ip address 10.1.3.254 255.255.255.0
	no shutdown
	exit
	exit
	write memory
```

-
	- Configurer les listes ACL

```bash
	en
	conf t
	access-list 100 deny icmp 10.1.3.0 0.0.0.255 10.1.2.0 0.0.0.255
	access-list 100 permit icmp 10.1.1.0 0.0.0.255 10.1.2.0 0.0.0.255
	access-list 100 permit ip any any
	exit
	write memory
```

- **Réseau 3 :**
	- Mettre en place le réseau 
		1. Configurer les IP sur les PC et les serveurs avec les passerelles 
		2. Mettre les IP sur les interfaces des 3 routeurs
		3. Configurer les routes 
Routeur 21 :
```bash
en
conf t
interface GigabitEthernet0/0/0
ip address 172.16.12.2 255.255.255.252
exit
interface GigabitEthernet0/0/1
ip address 172.16.2.254 255.255.255.0
ip access-group Deny_webFtp in
exit
ip route 172.16.13.0 255.255.255.252 172.16.12.1
ip route 172.16.3.0 255.255.255.0 172.16.12.1
ip route 172.16.1.0 255.255.255.0 172.16.12.1
exit
write memory

```
Routeur 20 :
```bash
en
conf t
interface GigabitEthernet0/0/0
ip address 172.16.1.254 255.255.255.0
exit
interface GigabitEthernet0/0/1
ip address 172.16.12.1 255.255.255.252
exit
interface Vlan1
ip address 172.16.13.1 255.255.255.252
exit
ip route 172.16.2.0 255.255.255.0 172.16.12.2
ip route 172.16.3.0 255.255.255.0 172.16.13.2
exit
write memory
```
Routeur 22 :
```bash
en
conf t
interface GigabitEthernet0/0/0
ip address 172.16.13.2 255.255.255.252
exit
interface GigabitEthernet0/0/1
ip address 172.16.3.254 255.255.255.0
ip access-group Deny_webFtp in
exit
ip route 172.16.12.0 255.255.255.252 172.16.13.1
ip route 172.16.2.0 255.255.255.0 172.16.13.1
ip route 172.16.1.0 255.255.255.0 172.16.13.1
exit
write memory
```
- 
	- Configurer les listes ACL sur les routeurs 22 et 21
```bash
conf t
ip access-list extended Deny_webFtp
 deny tcp host 172.16.3.10 host 172.16.1.100 eq 80
 deny tcp host 172.16.2.10 host 172.16.1.200 eq 21
 permit ip any any
exit
interface GigabitEthernet0/0/1
ip access-group Deny_webFtp in
exit
exit
write memory
```