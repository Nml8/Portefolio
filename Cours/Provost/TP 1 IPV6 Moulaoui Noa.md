

**Tableau d'adressage**

Comme vu sur le cours,  pour un usage domestique ou de site standard, l'IETF recommande d'allouer un bloc **`/56`** à chaque site, ce qui permet à chaque site de disposer de 256 sous-réseaux de taille **`/64`** (la taille standard pour n'importe quel réseau local LAN IPv6 afin de supporter le protocole SLAAC).
#### Allocation globale par site  :

- **Site 1 (Routeur 1) :** `2001:db8:acad:1000::/56`
    
- **Site 2 (Routeur 2) :** `2001:db8:acad:2000::/56`
    
- **Site 3 (Routeur 3) :** `2001:db8:acad:3000::/56`
    
- **Réseau d'Interconnexion (Switch 3) :** `2001:db8:acad:ffff::/64`

| **Équipement / Interface**     | **Sous-réseau assigné**   | **Adresse IPv6 de l'interface** | **Passerelle par défaut** |
| ------------------------------ | ------------------------- | ------------------------------- | ------------------------- |
| **Routeur 1** - LAN (G0/1)     | `2001:db8:acad:1000::/64` | `2001:db8:acad:1000::1/64`      | _N/A_                     |
| **Routeur 1** - Interco (G0/0) | `2001:db8:acad:ffff::/64` | `2001:db8:acad:ffff::1/64`      | _N/A_                     |
| **PC 1** - Local               | `2001:db8:acad:1000::/64` | `2001:db8:acad:1000::10/64`     | `2001:db8:acad:1000::1`   |
| **PC 2** - Local               | `2001:db8:acad:1000::/64` | `2001:db8:acad:1000::20/64`     | `2001:db8:acad:1000::1`   |
|                                |                           |                                 |                           |
| **Routeur 2** - LAN (G0/1)     | `2001:db8:acad:2000::/64` | `2001:db8:acad:2000::1/64`      | _N/A_                     |
| **Routeur 2** - Interco (G0/0) | `2001:db8:acad:ffff::/64` | `2001:db8:acad:ffff::2/64`      | _N/A_                     |
| **PC 3** - Local               | `2001:db8:acad:2000::/64` | `2001:db8:acad:2000::10/64`     | `2001:db8:acad:2000::1`   |
| **PC 4** - Local               | `2001:db8:acad:2000::/64` | `2001:db8:acad:2000::20/64`     | `2001:db8:acad:2000::1`   |
|                                |                           |                                 |                           |
| **Routeur 3** - LAN (G0/1)     | `2001:db8:acad:3000::/64` | `2001:db8:acad:3000::1/64`      | _N/A_                     |
| **Routeur 3** - Interco (G0/0) | `2001:db8:acad:ffff::/64` | `2001:db8:acad:ffff::3/64`      | _N/A_                     |
| **PC 5** - Local               | `2001:db8:acad:3000::/64` | `2001:db8:acad:3000::10/64`     | `2001:db8:acad:3000::1`   |
| **PC 6** - Local               | `2001:db8:acad:3000::/64` | `2001:db8:acad:3000::20/64`     | `2001:db8:acad:3000::1`   |

![[Schéma_RéseauIPv6.drawio.png]]

### Questions

1. Pourquoi utilise-t-on des adresses IPv6 au lieu d'IPv4 dans les réseaux modernes ?

- **Pénurie d'adresses :** Il n'y a plus d'adresses IPv4 disponibles dans le monde. IPv6 offre un nombre d'adresses quasi infini.
    
- **Fin du NAT obligatoire :** En IPv4, on utilise le NAT pour partager une adresse publique entre plusieurs PC. En IPv6, chaque machine retrouve une adresse unique et publique sur Internet, ce qui simplifie et accélère les connexions.
    
- **Configuration automatique :** Les appareils peuvent s'attribuer une adresse IPv6 tout seuls (via le protocole SLAAC), sans avoir obligatoirement besoin d'un serveur DHCP.
    

2. Expliquez comment la compression des adresses IPv6 fonctionne et donnez un exemple. Elle fonctionne grâce à deux règles simples :

3. **On supprime les zéros au début** de chaque bloc (par exemple, `:0db8:` devient `:db8:`).
    
4. **On remplace les blocs de zéros consécutifs par `::`** (on ne peut le faire **qu'une seule fois** dans l'adresse pour éviter les confusions).
    

- _Exemple :_ L'adresse `2001:0db8:acad:0000:0000:0000:0000:0001` se compresse en **`2001:db8:acad::1`**.
    

3. Comment calcule-t-on le nombre de sous-réseaux disponibles dans un bloc IPv6 donné ? On utilise la formule **$2^n$**, où $n$ est le nombre de bits que l'on prend au bloc de départ.

- _Exemple :_ Si on a un bloc en `/48` et que tu crées des sous-réseaux en `/64`, tu as emprunté $64 - 48 = 16$ bits.
    
- Le calcul est : $2^{16} = 65\ 536$ sous-réseaux disponibles.
    

4. Quels sont les avantages de l'utilisation de sous-réseaux /64 dans un réseau IPv6 ?

- **C'est la norme universelle :** En IPv6, la taille standard d'un réseau local (LAN) est le `/64`.
    
- **Obligatoire pour l'auto-configuration (SLAAC) :** Les fonctionnalités de configuration automatique des PC ne fonctionnent tout simplement pas si le masque est différent d'un `/64`.
    

5. Pourquoi est-il important d'anticiper les besoins futurs en matière de sous-réseaux ?

- **Pour éviter de tout refaire :** Modifier un plan d'adressage sur un réseau en entreprise prend énormément de temps et coupe le réseau des utilisateurs.
    
- **Pour évoluer facilement :** Si l'entreprise grandit (ajout d'un réseau Wi-Fi, de caméras, ou d'un nouveau bâtiment), on peut ajouter des sous-réseaux qui se suivent logiquement, ce qui garde les tables de routage des routeurs courtes et rapides.