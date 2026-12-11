3.1 Installation : Sous Debian, la commande apt-get install heartbeat rsyslog apache2 drbd-utils permet d’installer les paquets indispensables 

3.2 Edition de /etc/ha.d/ha.cf

```bash
logfacility local0
keepalive 2
deadtime 10
warntime 6
initdead 60
udpport 694
ucast eno2 192.168.1.1
ucast eno2 192.168.1.2
auto_failback on
IPaddr2 ::192.168.1.3/24/eno2:0 apache2 MailTo::root
drbddisk ::data
Filesystem ::/dev/drbd0 ::/data ::ext4
apache2
mysql-debian
MailTo ::root
node serv-a 
node serv-b # les noms (obtenus avec uname -n) des deux nœuds de notre cluster
```