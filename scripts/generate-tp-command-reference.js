const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const sourceRoot = path.join(root, "Cours");
const outputPath = path.join(root, "tp", "notes-commandes.html");

function collectMarkdown(directory, prefix = "") {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = path.join(directory, entry.name);
    const relativePath = path.join(prefix, entry.name);
    if (entry.isDirectory()) return collectMarkdown(absolutePath, relativePath);
    return entry.name.toLowerCase().endsWith(".md")
      ? [{ absolutePath, relativePath }]
      : [];
  });
}

function collectImageFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectImageFiles(absolutePath);
    return /\.(?:png|jpe?g|gif|webp|svg|bmp)$/i.test(entry.name) ? [absolutePath] : [];
  });
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttribute(text) {
  return escapeHtml(text).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function slugify(text) {
  return text.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function excludedReason(relativePath) {
  const fileName = path.basename(relativePath).toLowerCase();
  if (fileName.includes("rootkit") && fileName.includes("backdoor")) {
    return "Cette note décrit la mise en place d’une porte dérobée et n’est pas publiée.";
  }
  if (fileName.includes("tphack0112")) {
    return "Cette note concerne un exercice de phishing/challenge et contient des identifiants d’accès ; elle n’est pas publiée.";
  }
  if (fileName.includes("identité numérique")) {
    return "Cette note contient des données de compte et des réponses d’exercice, mais pas de commandes système.";
  }
  if (fileName.toLowerCase() === "tpbertin.md") {
    return "Cette note contient des identifiants de machines et des mots de passe, mais pas de lignes de commande à publier.";
  }
  return "";
}

function sanitize(text) {
  const secrets = [
    "P@ssw0rd",
    "DSRMgrp7*",
    "rootNo",
    "qfSszp$qPVWgFKb9",
    "TpHyperVBertin1!",
    "DebtpnoHyper",
    "UserOpass",
    "Poty45_",
    "OR'FIOhro:'",
    "267aafdc-8b96-4b6c-8b2c-5eda77d39227",
    "621f7628c951c955ceee1f8d6be9a79f"
  ];

  secrets.forEach((secret) => {
    const escaped = secret.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text.replace(new RegExp(escaped, "gi"), "[SECRET MASQUÉ]");
  });

  const personalNames = ["Moulaoui", "Noa", "Liottier", "Provost", "Sagnard", "Wallon", "Bertin", "Marc", "Jules"];
  personalNames.forEach((name) => {
    text = text.replace(new RegExp(`\\b${name}\\b`, "gi"), "[NOM MASQUÉ]");
  });

  return text
    .replace(/(^\s*(?:enable\s+secret|password)\s+)\S.*$/gim, "$1[SECRET MASQUÉ]")
    .replace(/\bcaterham\b/gi, "<HOTE_LAB>")
    .replace(/\b10\.4\.\d{1,3}\.\d{1,3}\b/g, "<HOTE_LAB>")
    .replace(/\b2a03:[0-9a-f:]+\b/gi, "<IPV6_LAB>")
    .replace(/^\s*(?:root@<HOTE_LAB>:\/#\s*)?chmod\s+-R\s+777\s+\/\s*$/gim, "[Commande destructive omise : permissions récursives sur la racine]");
}

const commandStart = /^(?:\$\s|#!\/|sudo\b|su\s+-?$|apt(?:-get)?\b|systemctl\b|ip\s+(?:address|route|link|addr|dhcp|access|ospf)|ping\b|nslookup\b|traceroute\b|tracert\b|dig\b|show\b|conf\s+t\b|configure\s+terminal\b|interface\b|router\s+ospf\b|switchport\b|access-list\b|service\s+password-encryption\b|username\b|enable\s+secret\b|docker\b|lv(?:create|remove|extend|convert|scan|display)?\b|pv(?:create|scan|display)?\b|vg(?:create|extend|scan|display)?\b|fdisk\b|mkfs(?:\.[\w]+)?\b|mount\b|umount\b|ssh(?:-keygen|-copy-id)?\b|rsync\b|scp\b|mysql\b|mariadb\b|firewall-cmd\b|iptables\b|nft\b|realm\b|samba-tool\b|Get-[\w-]+\b|New-[\w-]+\b|Set-[\w-]+\b|Install-[\w-]+\b|Enable-[\w-]+\b|Add-[\w-]+\b|netsh\b|curl\b|wget\b|chmod\b|chown\b|chgrp\b|grep\b|sed\b|awk\b|find\b|tar\b|logrotate\b|keepalived\b|haproxy\b|apachectl\b|a2(?:en|dis)\w+\b|exportfs\b|showmount\b|SELECT\b|CREATE\b|INSERT\b|UPDATE\b|DELETE\b|ALTER\b|GRANT\b|COMMIT\b|START\s+TRANSACTION\b|screen\b|passwd\b|cat\s|nano\s|mkdir\s|cp\s|mv\s|rm\s|touch\s|date\s|echo\s|crontab\b|partprobe\b|findmnt\b|lsblk\b|blkid\b|df\s|lsof\b|fuser\b|journalctl\b|rkhunter\b|trivy\b|fail2ban\b|debootstrap\b|chroot\b|hostname\b|uname\b|whoami\b|ls(?:\s|$)|head\s|tail\s|less\s|vim\s|vi\s|pwd(?:\s|$)|exit(?:\s|$)|ifconfig\b|netstat\b|route\b|ipconfig\b|reg\s+(?:add|query|delete)\b|node\b|python(?:3)?\b|php\b|bash\b|sh\s|export\s|[A-Za-z_][A-Za-z0-9_]*=)/i;

function readCodeAndCommands(file) {
  const lines = fs.readFileSync(file.absolutePath, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/);
  const blocks = [];
  const outside = [];
  let inFence = false;
  let fenceCharacter = "";
  let language = "";
  let fencedLines = [];
  let heading = "";

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const marker = line.match(/^\s*(```+|~~~+)(.*)$/);

    if (marker) {
      if (!inFence) {
        inFence = true;
        fenceCharacter = marker[1][0];
        language = marker[2].trim().split(/\s+/)[0] || "";
        fencedLines = [];
      } else if (marker[1][0] === fenceCharacter) {
        blocks.push({ context: heading || "Extrait de code", language, code: fencedLines.join("\n") });
        inFence = false;
        fencedLines = [];
      }
      continue;
    }

    if (inFence) {
      fencedLines.push(line);
      continue;
    }

    if (/^\s*#{1,6}\s+/.test(line)) heading = line.replace(/^\s*#{1,6}\s+/, "").trim();

    if (/^\s*#!\/bin\/(?:ba)?sh\b/.test(line)) {
      const scriptLines = [line];
      let nextIndex = index + 1;
      for (; nextIndex < lines.length; nextIndex += 1) {
        const scriptLine = lines[nextIndex];
        if (/^\s*#{1,6}\s+/.test(scriptLine)) break;
        if (scriptLine.trim() && !/^\s*(?:#|[A-Za-z_][A-Za-z0-9_]*=|\$?\w|\||>|&)/.test(scriptLine)) break;
        scriptLines.push(scriptLine);
      }
      blocks.push({ context: heading || "Script de la note", language: "bash", code: scriptLines.join("\n") });
      index = nextIndex - 1;
      continue;
    }

    if (/^\s*\/[^\s]+\s*\{\s*$/.test(line)) {
      const configLines = [line];
      let nextIndex = index + 1;
      for (; nextIndex < lines.length; nextIndex += 1) {
        configLines.push(lines[nextIndex]);
        if (/^\s*}\s*$/.test(lines[nextIndex])) break;
      }
      blocks.push({ context: heading || "Configuration de la note", language: "conf", code: configLines.join("\n") });
      index = nextIndex;
      continue;
    }

    const trimmed = line.trim();
    if (trimmed && commandStart.test(trimmed)) {
      outside.push({ context: heading || "Commande hors bloc de code", language: "", code: trimmed });
    } else {
      const cron = trimmed.match(/^(\S+\s+\S+\s+\S+\s+\S+\s+\S+\s+\w+\s+(?:bash|sh)\s+.+)$/);
      if (cron) outside.push({ context: heading || "Entrée cron", language: "", code: cron[1] });
    }

    for (const match of line.matchAll(/`([^`]+)`/g)) {
      const snippet = match[1].trim();
      if (snippet && commandStart.test(snippet)) {
        outside.push({ context: heading || "Commande citée dans la note", language: "", code: snippet });
      }
    }
  }

  if (inFence && fencedLines.length) {
    blocks.push({ context: heading || "Extrait de code", language, code: fencedLines.join("\n") });
  }

  const existing = new Set(blocks.map((block) => block.code.trim()));
  const seen = new Set();
  const uniqueOutside = outside.filter((block) => {
    const key = block.code.trim();
    if (!key || existing.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { blocks, outside: uniqueOutside };
}

const imageFilesByName = new Map(
  collectImageFiles(sourceRoot).map((imagePath) => [path.basename(imagePath).toLowerCase(), imagePath])
);

function resolveImagePath(file, reference) {
  const cleanReference = reference.split("|")[0].trim().replace(/^<|>$/g, "");
  const candidates = [
    path.resolve(path.dirname(file.absolutePath), cleanReference),
    path.resolve(sourceRoot, cleanReference),
    path.resolve(sourceRoot, "src", path.basename(cleanReference))
  ];
  const resolved = candidates.find((candidate) => fs.existsSync(candidate));
  return resolved || imageFilesByName.get(path.basename(cleanReference).toLowerCase()) || "";
}

function readImages(file) {
  const lines = fs.readFileSync(file.absolutePath, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/);
  const images = [];
  let heading = "";

  function addImage(reference, alt) {
    if (/^data:image\/[\w.+-]+;base64,/i.test(reference)) {
      const match = reference.match(/^data:(image\/[\w.+-]+);base64,([\s\S]*)$/i);
      if (!match) return;
      const extension = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/gif": ".gif",
        "image/webp": ".webp",
        "image/svg+xml": ".svg",
        "image/bmp": ".bmp"
      }[match[1].toLowerCase()] || ".png";
      images.push({
        data: Buffer.from(match[2], "base64"),
        extension,
        alt,
        context: heading
      });
      return;
    }

    if (/^(?:https?:|data:)/i.test(reference)) {
      images.push({ missingReference: reference, alt, context: heading });
      return;
    }

    const sourcePath = resolveImagePath(file, reference);
    if (sourcePath) {
      images.push({
        sourcePath,
        extension: path.extname(sourcePath).toLowerCase(),
        alt,
        context: heading
      });
    } else {
      images.push({ missingReference: reference.split("|")[0].trim(), alt, context: heading });
    }
  }

  lines.forEach((line) => {
    const headingMatch = line.match(/^\s*#{1,6}\s+(.+?)\s*#*\s*$/);
    if (headingMatch) heading = headingMatch[1].trim();

    for (const match of line.matchAll(/!\[\[([^\]]+)\]\]/g)) {
      addImage(match[1].split("|")[0].trim(), "");
    }
    for (const match of line.matchAll(/!\[([^\]]*)\]\((<[^>]+>|[^)]+)\)/g)) {
      addImage(match[2].replace(/^<|>$/g, ""), match[1].trim());
    }
    for (const match of line.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
      addImage(match[1], "");
    }
  });

  return images;
}

function renderBlock(block, index) {
  const context = block.context
    ? `<span class="command-context">${escapeHtml(sanitize(block.context))}</span>`
    : "";
  const language = block.language
    ? `<span class="command-language">${escapeHtml(block.language)}</span>`
    : "";
  return `<article class="source-code-block"><div class="source-code-meta">${context}${language}<span class="command-number">Extrait ${String(index + 1).padStart(2, "0")}</span></div><pre><code>${escapeHtml(sanitize(block.code))}</code></pre></article>`;
}

const allSources = collectMarkdown(sourceRoot);
const excluded = [];
const sourceById = new Map();

allSources.forEach((file) => {
  const reason = excludedReason(file.relativePath);
  if (reason) {
    excluded.push(reason);
    return;
  }

  const sourceId = slugify(file.relativePath.replace(/\\/g, "-").replace(/\.md$/i, ""));
  sourceById.set(sourceId, {
    ...file,
    ...readCodeAndCommands(file),
    images: readImages(file)
  });
});

const topicDefinitions = [
  {
    id: "haute-disponibilite-linux",
    title: "Haute disponibilité Linux · DRBD et Keepalived",
    sourceIds: ["bertin-sans-titre"]
  },
  {
    id: "programmation-sql-oracle",
    title: "Programmation SQL avec Oracle",
    sourceIds: ["bertin-tp-oracle-moulaoui-noa"]
  },
  {
    id: "active-directory-gpo",
    title: "Active Directory et stratégies de groupe",
    sourceIds: ["liottier-dossier-de-realisation-td-active-directory-et-strategies-de-groupe-gpo"]
  },
  {
    id: "acl-reseau",
    title: "Filtrage réseau avec ACL",
    sourceIds: ["provost-tp-acl-marc-provost"]
  },
  {
    id: "routage-ospf",
    title: "Routage dynamique OSPF",
    sourceIds: ["provost-tp-ospf-2-moulaoui-noa"]
  },
  {
    id: "plan-adressage-reseau",
    title: "Plan d’adressage et configuration réseau",
    sourceIds: ["provost-tp-reseau-site-2"]
  },
  {
    id: "diagnostic-reseau",
    title: "Diagnostic et dépannage réseau",
    sourceIds: ["provost-tp-resolution-probleme-reseau-provost"]
  },
  {
    id: "migration-base-donnees",
    title: "Migration de base de données",
    sourceIds: ["sagnard-sans-titre"]
  },
  {
    id: "sauvegarde-journaux",
    title: "Sauvegarde et rotation des journaux",
    sourceIds: ["sagnard-tp-minecraft-logrotate"]
  },
  {
    id: "serveur-web-nfs",
    title: "Serveur Web et partage NFS",
    sourceIds: ["sagnard-tp-nfs-web"]
  },
  {
    id: "replication-mariadb",
    title: "Réplication MariaDB",
    sourceIds: ["sagnard-tp-replication-mariadb"]
  },
  {
    id: "audit-durcissement-linux",
    title: "Audit et durcissement Linux",
    sourceIds: [
      "wallon-tp-hacking-securisation-corrige",
      "sagnard-tp-veille-technologique-rkhunter-rootkit-hunter"
    ]
  },
  {
    id: "snapshot-sauvegarde",
    title: "Snapshots LVM et sauvegarde/restauration",
    sourceIds: [
      "wallon-snapshot-gw-tp-sauvegarde-sur-backup",
      "wallon-snapshot-gw-procedure-snapshot-lvm-a-chaud-d-un-service-java-debian",
      "wallon-snapshot-gw-prepa-eval-sauvegarde"
    ]
  },
  {
    id: "droits-posix",
    title: "Droits et permissions POSIX",
    sourceIds: ["wallon-td-droit-posix-simple-suite-tp-precedent"]
  },
  {
    id: "conteneurisation-docker",
    title: "Conteneurisation avec Docker",
    sourceIds: [
      "wallon-tp-conteneurisation-1",
      "wallon-tp-conteneurisation-docker"
    ]
  }
];

const minimumTechnicalLines = 15;
const topics = topicDefinitions.map((definition) => {
  const sources = definition.sourceIds.map((id) => {
    const source = sourceById.get(id);
    if (!source) throw new Error(`Source manquante pour le thème ${definition.id}: ${id}`);
    return source;
  });
  const snippets = sources.flatMap((source) => [...source.blocks, ...source.outside]);
  const technicalLines = snippets.reduce(
    (total, snippet) => total + snippet.code.split(/\r?\n/).filter((line) => line.trim()).length,
    0
  );
  return { ...definition, snippets, technicalLines };
}).filter((topic) => topic.technicalLines >= minimumTechnicalLines);

const imageOutputRoot = path.join(root, "assets", "images", "tp");
fs.mkdirSync(imageOutputRoot, { recursive: true });
const redactedImageOverrides = new Map([
  ["pasted image 20260428104212.png", {
    fileName: "nfs-server-overview.png",
    alt: "Tableau de bord du serveur de partage NFS"
  }],
  ["pasted image 20260428104235.png", {
    fileName: "nfs-mount-configuration.png",
    alt: "Montage du partage NFS sur le serveur web"
  }],
  ["pasted image 20260428111700.png", {
    fileName: "nfs-storage-check.png",
    alt: "Vérification du stockage monté sur le serveur web"
  }]
]);

function prepareTopicImages(topic) {
  const seen = new Set();
  const images = [];
  const missing = [];

  topic.sourceIds.forEach((sourceId) => {
    const source = sourceById.get(sourceId);
    source.images.forEach((image) => {
      if (image.missingReference) {
        missing.push(image.missingReference);
        return;
      }

      const uniqueKey = image.sourcePath || image.data.toString("base64");
      if (seen.has(uniqueKey)) return;
      seen.add(uniqueKey);

      const override = image.sourcePath
        ? redactedImageOverrides.get(path.basename(image.sourcePath).toLowerCase())
        : null;
      if (override) {
        const overridePath = path.join(imageOutputRoot, override.fileName);
        if (!fs.existsSync(overridePath)) {
          throw new Error(`L’image anonymisée requise est introuvable : ${override.fileName}`);
        }
        images.push({
          relativePath: `../assets/images/tp/${override.fileName}`,
          alt: override.alt,
          context: image.context
        });
        return;
      }

      const extension = image.extension || ".png";
      const fileName = `${topic.id}-${String(images.length + 1).padStart(2, "0")}${extension}`;
      const outputPath = path.join(imageOutputRoot, fileName);
      if (image.data) {
        fs.writeFileSync(outputPath, image.data);
      } else {
        fs.copyFileSync(image.sourcePath, outputPath);
      }
      images.push({
        relativePath: `../assets/images/tp/${fileName}`,
        alt: image.alt,
        context: image.context
      });
    });
  });

  return { images, missing };
}

function renderImageGallery(topic, collapsible) {
  if (!topic.images.length) return "";
  const figures = topic.images.map((image, index) => {
    const description = sanitize(image.alt || image.context || `Illustration ${index + 1} du TP`)
      .replace(/^\*+|\*+$/g, "")
      .trim();
    const alt = sanitize(`${topic.title} — ${description}`);
    return `<figure class="tp-figure"><a href="${image.relativePath}" target="_blank" rel="noopener noreferrer"><img src="${image.relativePath}" alt="${escapeAttribute(alt)}" loading="lazy"></a><figcaption>${escapeHtml(description)}</figcaption></figure>`;
  }).join("\n");
  const grid = `<div class="tp-image-grid">${figures}</div>`;
  return collapsible
    ? `<details class="tp-image-gallery"><summary>Captures et schémas (${topic.images.length})</summary>${grid}</details>`
    : `<div class="tp-image-gallery"><h3>Captures et schémas</h3>${grid}</div>`;
}

function renderTopic(topic, collapsibleImages) {
  const content = topic.snippets.map(renderBlock).join("\n");
  const details = `<details class="note-source" id="${topic.id}"><summary><span>${escapeHtml(topic.title)}</span><small>${topic.technicalLines} ligne(s) technique(s) · ${topic.snippets.length} extrait(s)</small></summary><div class="note-source-content">${content}</div></details>`;
  return `${details}${renderImageGallery(topic, collapsibleImages)}`;
}

const topicMarkupById = new Map();
const indexLinks = [];
const topicSections = [];
const missingImageReferences = [];
let totalCodeBlocks = 0;
let totalOutsideCommands = 0;
let totalImages = 0;

topics.forEach((topic) => {
  const imageResult = prepareTopicImages(topic);
  topic.images = imageResult.images;
  imageResult.missing.forEach((reference) => {
    missingImageReferences.push({ topic: topic.title, reference });
  });
  totalImages += topic.images.length;
  indexLinks.push(`<a href="#${topic.id}">${escapeHtml(topic.title)}</a>`);
  topicSections.push(renderTopic(topic, true));
  topicMarkupById.set(topic.id, renderTopic(topic, false));

  topic.sourceIds.forEach((sourceId) => {
    const source = sourceById.get(sourceId);
    totalCodeBlocks += source.blocks.length;
    totalOutsideCommands += source.outside.length;
  });
});

const includedSourceIds = new Set(topics.flatMap((topic) => topic.sourceIds));

const page = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Sélection anonymisée de commandes et configurations issues des travaux pratiques en systèmes et réseaux.">
  <title>Commandes des TP — Noa Moulaoui</title>
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../assets/style.css">
  <script src="../assets/script.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <header class="site-header"><a class="brand" href="../index.html"><span class="brand-mark">NM</span><span>Noa Moulaoui<span class="brand-sub">SISR · Systèmes & réseaux</span></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation">Menu</button><nav id="navigation" class="site-nav" aria-label="Navigation principale"><a href="../index.html">Accueil</a><a href="../contact.html">CV / Contact</a><a href="../projets.html">Projets</a><a href="../experiences.html">Tableau E5</a><a class="active" aria-current="page" href="../travaux.html">Travaux & TP</a><a href="../veille.html">Veille techno</a></nav></header>
  <main id="contenu" class="wrap article-layout"><article class="article">
    <a class="back-link" href="../travaux.html">← Tous les travaux pratiques</a>
    <p class="eyebrow">Sélection · Travaux pratiques</p>
    <h1>Commandes &<br><span class="text-accent">configurations utiles.</span></h1>
    <p class="article-intro">Une sélection de commandes et configurations classées par thème. Les noms de personnes, chemins d’origine et informations d’accès ne sont pas affichés. Les TP moins fournis sont résumés dans le <a href="../experiences.html#tableau">tableau E5</a>.</p>
    <aside class="notice"><b>À utiliser dans un laboratoire uniquement.</b> Vérifie les interfaces, adresses, volumes, chemins et versions avant chaque manipulation. Certaines opérations d’écriture, de formatage, de restauration ou de suppression sont destructives ; ne les exécute jamais sur une machine ou des données à conserver.</aside>
    <section class="article-section"><h2>Thèmes détaillés</h2><nav class="note-source-index" aria-label="Sommaire des thèmes">${indexLinks.join("")}</nav></section>
    <section class="article-section"><h2>Commandes par thème</h2>${topicSections.join("\n")}</section>
    <section class="article-section"><h2>Sélection des contenus</h2><p>Une fiche détaillée est conservée à partir de ${minimumTechnicalLines} lignes techniques. Les sujets moins fournis sont synthétisés dans le tableau E5. Les notes contenant des identifiants, des données personnelles ou des techniques de porte dérobée ne sont pas reproduites.</p></section>
    <p class="article-disclaimer">${topics.length} thèmes détaillés · ${totalCodeBlocks} blocs de code · ${totalOutsideCommands} commandes hors bloc. Les commandes et configurations sont des exemples pédagogiques ; adapte-les uniquement à un environnement autorisé.</p>
  </article></main>
  <footer class="site-footer"><a class="footer-brand" href="../index.html">NM <span>Noa Moulaoui</span></a><p>Portfolio BTS SIO SISR · <span data-year></span></p><a href="../travaux.html">Travaux & TP</a><a href="#contenu">Retour en haut ↑</a></footer>
</body>
</html>`;

fs.writeFileSync(outputPath, page, "utf8");

const pageSources = {
  "active-directory.html": [
    "active-directory-gpo"
  ],
  "vlan-reseau.html": [
    "plan-adressage-reseau",
    "acl-reseau",
    "routage-ospf",
    "diagnostic-reseau"
  ],
  "web-nfs.html": ["serveur-web-nfs"],
  "conteneurisation.html": ["conteneurisation-docker"],
  "sauvegarde-securite.html": ["audit-durcissement-linux"],
  "partitionnement.html": [],
  "snapshot.html": ["snapshot-sauvegarde"]
};

Object.entries(pageSources).forEach(([pageName, sourceIds]) => {
  const pagePath = path.join(root, "tp", pageName);
  const existing = fs.readFileSync(pagePath, "utf8")
    .replace(/<!-- BEGIN GENERATED SOURCE COMMANDS -->[\s\S]*?<!-- END GENERATED SOURCE COMMANDS -->\s*/g, "");
  const selectedTopics = sourceIds.map((id) => topicMarkupById.get(id)).filter(Boolean);
  if (!selectedTopics.length) {
    fs.writeFileSync(pagePath, existing, "utf8");
    return;
  }

  const generatedSection = `<!-- BEGIN GENERATED SOURCE COMMANDS -->
  <section class="article-section source-command-section"><h2>Commandes et configurations du TP</h2><p>Extraits techniques regroupés par thème ; les noms de personnes et informations d’accès ont été masqués.</p>${selectedTopics.join("\n")}</section>
  <!-- END GENERATED SOURCE COMMANDS -->
  `;
  const disclaimer = '<p class="article-disclaimer">';
  if (!existing.includes(disclaimer)) {
    throw new Error(`Impossible de trouver l’emplacement de l’annexe dans ${pageName}.`);
  }
  fs.writeFileSync(pagePath, existing.replace(disclaimer, `${generatedSection}${disclaimer}`), "utf8");
});

console.log(JSON.stringify({
  totalMarkdown: allSources.length,
  publishedTopics: topics.length,
  includedMarkdown: includedSourceIds.size,
  excludedMarkdown: excluded.length,
  minimumTechnicalLines,
  codeBlocks: totalCodeBlocks,
  standaloneCommands: totalOutsideCommands,
  bytes: Buffer.byteLength(page),
  detailedPagesUpdated: Object.keys(pageSources).length,
  imagesAdded: totalImages,
  missingImages: missingImageReferences.length
}, null, 2));
missingImageReferences.forEach(({ topic, reference }) => {
  console.warn(`Image introuvable pour « ${topic} » : ${reference}`);
});
