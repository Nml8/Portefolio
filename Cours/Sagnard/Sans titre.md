### <u>Contexte :</u>
Vous souhaitez moderniser votre infrastructure en migrant vos serveurs actuels vers de nouveaux. Voici ce que vous avez aujourd’hui :

- **Un serveur web** (web1) : il héberge votre site web (5 Go) et sa configuration.
- **Un serveur de base de données** (bdd1) : il contient vos données (entre 5 et 7 Go).

Vous voulez aussi :

- Changer votre **reverse proxy** (actuellement haproxy1) et votre **@IP publique**.
- Mettre à jour les **enregistrements DNS** pour qu’ils pointent vers les nouvelles machines.

Nous avons préparé deux nouveaux serveurs pour vous :

- **web_new** : pour remplacer web1.
- **bdd_new** : pour remplacer bdd1.

Nous vous proposons **4 scénarios** pour réaliser cette migration.

**WEB :**

- <u>Scénario 1 :</u>
    
    - Nom de domaine : migration du pointage le jour J
        
        - Fichiers web : arrêt du serveur apache pour mettre hors ligne le serveur et copie des données sur le nouveau
            
            - Configuration web : copie identique

- <u>Scénario 2 :</u>
    
    - Nom de domaine : redirection http depuis l'ancien haproxy vers le nouveau puis modification du pointage de nom de domaine
        
        - Fichiers web : préparation d'un script avec RSYNC quelques jours avant, dernier rsync le jour J et arrêt d'apache sur le serveur actuel
            
            - Configuration web : copie identique


**BDD :**

- <u>Scénario 1 :</u>
    
    - Mise en lecture seule de la base de données
        
        - Dump de la base
            
            - arrêt du service base de données
            - copie vers le nouveau serveur et import

- <u>Scénario 2 :</u>
    
    - Mise en réplication de la nouvelle base de donnée sur l'ancienne (la nouvelle devient slave de l'ancienne)
        
        - Jour J : arrêt de l'ancienne base et suppression sur la nouvelle des mécanismes de réplication

Parmi les différents ci-dessus, nous avons choisis le **Scénario 1** pour votre base de données.

---
### **Scénario 1 :** Migration de la base de données (**résumé**)

**Objectif** : Migrer la base de données bdd1 → bdd_new.
##### **Étapes clés**

1. **Passer bdd1 en lecture seule** (`SET GLOBAL read_only = ON;`).
2. **Effectuer un dump** (`mysqldump --single-transaction --all-databases > bdd_dump.sql`).
3. **Transférer le dump** vers bdd_new (`scp` ou `rsync`).
4. **Arrêter MySQL sur bdd1** (`systemctl stop mysql`).
5. **Importer le dump sur bdd_new** (`mysql -u root -p < bdd_dump.sql`).
6. **Vérifier l’intégrité** des données sur bdd_new.
7. **Mettre à jour les applications** pour pointer vers bdd_new.
8. **Désactiver bdd1** une fois la migration validée.

**Temps estimé** : 

| Étape            | Durée estimée |
| ---------------- | ------------- |
| Préparation      | 10 min        |
| Lecture seule    | 5 min         |
| Dump             | 20-40 min     |
| Transfert        | 10-30 min     |
| Arrêt MySQL      | 5 min         |
| Import           | 30-60 min     |
| Vérifications    | 15 min        |
| Mise à jour apps | 10 min        |
| **Total**        | **1h30 - 2h** |

---
### **Scénario 1 :** Migration de la base de données (**détaillé**)

**Objectif** : Migrer la base de données avec un temps d’indisponibilité minimal, en passant par une phase de lecture seule.

### **Étapes détaillées**

#### **1. Préparation (10 min)**

- Script pour générer une grosse base de données :
```sql
-- =====================================================
-- TP Benchmark MariaDB
-- Génération d'une base de données d'environ 5 Go
-- =====================================================

DROP DATABASE IF EXISTS benchmark_db;
CREATE DATABASE benchmark_db;
USE benchmark_db;

-- =====================================================
-- Table principale
-- =====================================================

CREATE TABLE big_table (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    created_at DATETIME NOT NULL,
    user_id INT NOT NULL,
    status TINYINT NOT NULL,
    payload LONGTEXT NOT NULL
) ENGINE=InnoDB;

-- =====================================================
-- Table temporaire contenant les nombres 1 à 524288
-- =====================================================

CREATE TABLE numbers (
    n INT PRIMARY KEY
) ENGINE=InnoDB;

INSERT INTO numbers VALUES (1);

-- Doublement du nombre de lignes
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;
INSERT INTO numbers SELECT n + (SELECT MAX(n) FROM numbers) FROM numbers;

-- On obtient 524 288 lignes

-- =====================================================
-- Génération des données (~5 Go)
-- Chaque ligne contient environ 10 Ko
-- =====================================================

INSERT INTO big_table (
    created_at,
    user_id,
    status,
    payload
)
SELECT
    NOW(),
    n,
    1,
    REPEAT('X', 10240)
FROM numbers;

-- =====================================================
-- Vérification
-- =====================================================

SELECT COUNT(*) AS nombre_de_lignes
FROM big_table;

SELECT
    table_name,
    ROUND((data_length + index_length) / 1024 / 1024 / 1024, 2) AS taille_gb
FROM information_schema.tables
WHERE table_schema = 'benchmark_db';

-- =====================================================
-- Fin du script
-- =====================================================
```

- **Vérifier la taille exacte de la base** :
```bash
mysql -u root -p -e "SELECT table_schema, SUM(data_length + index_length)/1024/1024 AS 'Size (MB)' FROM information_schema.tables GROUP BY table_schema;"
```

- **Noter les identifiants** (utilisateur, mot de passe, noms de bases) de **bdd1**.
---
#### **2. Passer la base en lecture seule (5 min)**

- **Sur bdd1** :
```bash
mysql -u root -p -e "SET GLOBAL read_only = ON;"
```

**Vérification** :
```bash
mysql -u root -p -e "SHOW VARIABLES LIKE 'read_only';"
```

→ Doit retourner `ON`.

---
#### **3. Effectuer un dump de la base (20-40 min)**

- **Sur bdd1** :
```bash
mysqldump -u root -p --single-transaction --routines --triggers --all-databases > bdd_dump.sql
```

- `--single-transaction` : évite les verrous sur les tables InnoDB.
- `--routines` et `--triggers` : inclut les procédures et déclencheurs.
- **Compresser le dump** (optionnel, pour accélérer le transfert) :

```bash
gzip bdd_dump.sql
```
---

#### **4. Transférer le dump vers bdd_new (10-30 min)**

- **Depuis bdd1** :
```bash
scp bdd_dump.sql.gz root@10.4.253.137:/tmp/
```

ou avec `rsync` pour une reprise en cas d’échec :
```bash
rsync -avz bdd_dump.sql.gz root@10.4.253.137:/tmp/
```

---

#### **5. Arrêter le service MySQL sur bdd1 (5 min)**

- **Sur bdd1** :
```bash
sudo systemctl stop mysql
```

**Vérification** :
```
sudo systemctl status mysql
```

   → Doit indiquer `inactive`.

---

#### **6. Importer le dump sur bdd_new (30-60 min)**

**Sur bdd_new** :
```bash
gunzip < /tmp/bdd_dump.sql.gz | mysql -u root -p
```
 
- Si la base est volumineuse, surveiller l’espace disque :
```bash
df -h
```

---

#### **7. Vérifications post-import (15 min)**

**Sur bdd_new** :

- Vérifier la taille des bases :
```bash
mysql -u root -p -e "SHOW DATABASES;"
```

- Tester la connexion et quelques requêtes :
```bash
mysql -u root -p -e "USE nom_de_la_base; SHOW TABLES; SELECT COUNT(*) FROM une_table;"
```

---

#### **8. Redémarrer bdd1 en lecture/écriture (5 min)**

- **Sur bdd1** (si besoin de revenir en arrière) :
```bash
sudo systemctl start mysql
mysql -u root -p -e "SET GLOBAL read_only = OFF;"
```

---

#### **9. Mise à jour des applications (10 min)**

- **Pointer les applications vers bdd_new** :
    - Mettre à jour les fichiers de configuration (ex: `wp-config.php`, `settings.py`, etc.) avec les nouvelles coordonnées de **bdd_new**.
    - Tester le bon fonctionnement.

---

#### **10. Désactiver définitivement bdd1 (5 min)**

- **Arrêter et désactiver le service** :
```bash
sudo systemctl stop mysql
sudo systemctl disable mysql
``` 

---

### **Points de vigilance**

- **Sauvegarde** : Conserver une copie du dump sur **bdd1** jusqu’à validation complète.
- **DNS/Reverse Proxy** : Ne pas oublier de mettre à jour les pointages DNS et la configuration du reverse proxy (haproxy1 → nouveau reverse proxy) **après** validation de la migration.
- **Tests** : Vérifier que toutes les applications fonctionnent correctement avec **bdd_new** avant de désactiver **bdd1**.

---
