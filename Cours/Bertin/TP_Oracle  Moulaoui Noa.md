1. **Ma première impression sur Oracle**  
    Oracle m’a paru très complet et très puissant. On voit rapidement que c’est un vrai système utilisé en entreprise et pas juste une petite base de données simple. La ligne de commande avec SQL Plus demande d’être précis, mais ça permet de mieux comprendre comment fonctionne la base de données. J’ai aussi trouvé intéressant le fait qu’Oracle gère les utilisateurs, les droits et les procédures automatiquement.
2. **La requête qui m’a le plus impressionné**  
    La procédure PL/SQL `gestion_stock` m’a particulièrement impressionné car elle combine plusieurs notions avancées : sélection de données, conditions, mises à jour, gestion des erreurs et historique automatique.

```
CREATE OR REPLACE PROCEDURE gestion_stock (
    p_reference IN VARCHAR2,
    p_type      IN CHAR,
    p_quantite  IN NUMBER,
    p_comment   IN VARCHAR2 DEFAULT 'Standard'
) IS
    v_id_mat NUMBER;
    v_stock_actuel NUMBER;
BEGIN
    SELECT id_mat, quantite 
    INTO v_id_mat, v_stock_actuel
    FROM materiel
    WHERE reference = p_reference;

    IF p_type = 'E' THEN
        UPDATE materiel 
        SET quantite = quantite + p_quantite 
        WHERE id_mat = v_id_mat;
        
    ELSIF p_type = 'S' THEN
        IF v_stock_actuel >= p_quantite THEN
            UPDATE materiel 
            SET quantite = quantite - p_quantite 
            WHERE id_mat = v_id_mat;
        ELSE
            RAISE_APPLICATION_ERROR(-20001, 'ERREUR : Stock insuffisant.');
        END IF;
    END IF;

    INSERT INTO mouvements (id_mat, type_mouv, quantite, commentaire)
    VALUES (v_id_mat, p_type, p_quantite, p_comment);

    COMMIT;
END;
/
```

3. **À votre avis, combien existe-t-il de types d’objets sous Oracle ?**  
    Il existe beaucoup de types d’objets sous Oracle, probablement plusieurs dizaines. Dans le TP, on voit déjà : les **tables**, les **vues**, les **procédures stockées**, les **utilisateurs**, les **contraintes**.

 Mais il y a aussi les index, les triggers, les séquences, les fonctions, etc. Donc on peut dire qu’il existe au moins une dizaine de types d’objets différents sous Oracle.