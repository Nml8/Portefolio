document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.querySelector(".menu-toggle");
  var navigation = document.querySelector(".site-nav");

  if (toggle && navigation) {
    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      navigation.classList.toggle("open", !isOpen);
    });
  }

  document.querySelectorAll("[data-year]").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });

  var sourceIndex = document.querySelector(".note-source-index");
  if (sourceIndex) {
    var openSourceDetails = function (hash) {
      var source = document.getElementById(hash.replace(/^#/, ""));
      if (source && source.tagName === "DETAILS") source.open = true;
    };
    sourceIndex.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function () {
        openSourceDetails(link.getAttribute("href"));
      });
    });
    if (window.location.hash) openSourceDetails(window.location.hash);
  }

  var cveList = document.getElementById("cve-list");
  var refreshButton = document.getElementById("refresh-cves");
  var feedStatus = document.getElementById("feed-status");
  var techFilter = document.getElementById("filter-tech");
  var severityFilter = document.getElementById("filter-severity");
  var signalFilter = document.getElementById("filter-signal");
  var searchFilter = document.getElementById("filter-search");
  var clearFiltersButton = document.getElementById("clear-cve-filters");
  var cveCount = document.getElementById("cve-count");
  var filterStatus = document.getElementById("filter-status");
  var emptyMessage = document.getElementById("cve-empty");

  if (cveList && refreshButton && feedStatus && techFilter && severityFilter &&
      signalFilter && searchFilter && clearFiltersButton && cveCount && emptyMessage) {
    var apiUrl = "https://cve.now/api/v1/cves";
    var techUrl = "https://cve.now/api/v1/tech?limit=200";
    var currentCards = [];
    var latestRequest = 0;
    var translationCache = Object.create(null);
    var translationQueue = Promise.resolve();
    var lastTranslationAt = 0;
    var translationBlockedUntil = 0;
    var translationRateLimited = false;

    var addText = function (parent, tag, className, value) {
      var element = document.createElement(tag);
      if (className) element.className = className;
      element.textContent = value;
      parent.appendChild(element);
      return element;
    };

    var translateToFrench = function (text, requestId) {
      var sourceText = text.trim();
      if (Object.prototype.hasOwnProperty.call(translationCache, sourceText)) {
        return Promise.resolve(translationCache[sourceText]);
      }

      var truncated = sourceText.length > 400;
      var query = new URLSearchParams({
        q: sourceText.slice(0, 400),
        langpair: "en|fr"
      });

      var queuedTranslation = translationQueue.then(function () {
        if (requestId !== latestRequest) return null;
        if (Date.now() < translationBlockedUntil) {
          throw new Error("Le service de traduction est temporairement limité.");
        }

        var wait = Math.max(0, 1000 - (Date.now() - lastTranslationAt));
        return new Promise(function (resolve) {
          setTimeout(resolve, wait);
        }).then(function () {
          if (requestId !== latestRequest) return null;
          if (Date.now() < translationBlockedUntil) {
            throw new Error("Le service de traduction est temporairement limité.");
          }

          translationRateLimited = false;
          lastTranslationAt = Date.now();
          return fetch("https://api.mymemory.translated.net/get?" + query.toString())
            .then(function (response) {
              if (response.status === 429) {
                translationBlockedUntil = Date.now() + 5 * 60 * 1000;
                translationRateLimited = true;
                throw new Error("MyMemory a limité temporairement les demandes.");
              }
              if (!response.ok) throw new Error("Réponse HTTP " + response.status);
              return response.json();
            })
            .then(function (data) {
              if (data.responseStatus !== 200 || !data.responseData || !data.responseData.translatedText) {
                throw new Error(data.responseDetails || "La traduction n’est pas disponible.");
              }
              var translatedText = data.responseData.translatedText.trim();
              if (translatedText.toLowerCase() === sourceText.slice(0, 400).toLowerCase()) {
                throw new Error("La source n’a pas fourni de traduction française.");
              }
              translatedText += truncated ? " … (résumé partiel)" : "";
              translationCache[sourceText] = translatedText;
              return translatedText;
            });
        });
      });

      // Keep later translations moving; translateField reports each rejection in the page status.
      translationQueue = queuedTranslation.catch(function () {});
      return queuedTranslation;
    };

    var getSeverity = function (item) {
      var severity = item.severity;
      if (severity && typeof severity === "object") severity = severity.value || severity.label;
      if (!severity && item.statedSeverity) {
        severity = typeof item.statedSeverity === "string"
          ? item.statedSeverity
          : item.statedSeverity.value;
      }

      severity = typeof severity === "string" ? severity.toLowerCase() : "";
      if (["critical", "high", "medium", "low"].indexOf(severity) !== -1) return severity;

      var score = typeof item.cvss === "number" ? item.cvss : null;
      if (score === null && item.severity && typeof item.severity === "object") {
        score = item.severity.cvss;
      }
      if (score === null || isNaN(score)) return "";
      if (score >= 9) return "critical";
      if (score >= 7) return "high";
      if (score >= 4) return "medium";
      return "low";
    };

    var relativeTime = function (date) {
      var minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
      if (minutes < 1) return "Repérée à l’instant";
      if (minutes < 60) return "Repérée il y a " + minutes + " min";
      var hours = Math.floor(minutes / 60);
      if (hours < 24) return "Repérée il y a " + hours + " h";
      var days = Math.floor(hours / 24);
      return "Repérée il y a " + days + (days > 1 ? " jours" : " jour");
    };

    var applySearch = function () {
      var searchTerm = searchFilter.value.trim().toLocaleLowerCase("fr-FR");
      var visibleCount = 0;
      currentCards.forEach(function (entry) {
        var matches = !searchTerm || entry.searchText.indexOf(searchTerm) !== -1;
        entry.card.hidden = !matches;
        if (matches) visibleCount++;
      });

      cveCount.textContent = visibleCount + " résultat(s) affiché(s) sur " +
        currentCards.length + " chargé(s).";
      emptyMessage.hidden = visibleCount !== 0;
      if (visibleCount === 0) {
        emptyMessage.textContent = currentCards.length
          ? "Aucune vulnérabilité ne correspond à cette recherche."
          : "Aucune vulnérabilité ne correspond aux filtres sélectionnés.";
      }
    };

    var translateField = function (element, text, failures, requestId) {
      return translateToFrench(text, requestId)
        .then(function (translatedText) {
          if (translatedText && requestId === latestRequest) element.textContent = translatedText;
        })
        .catch(function (error) {
          if (requestId !== latestRequest) return;
          failures.count++;
          element.textContent = text;
        });
    };

    var loadTechnologies = function () {
      fetch(techUrl)
        .then(function (response) {
          if (!response.ok) throw new Error("Réponse HTTP " + response.status);
          return response.json();
        })
        .then(function (data) {
          if (!Array.isArray(data.items)) throw new Error("Le catalogue de technologies est invalide.");
          data.items.sort(function (a, b) {
            return (a.title || a.id).localeCompare(b.title || b.id, "fr");
          });
          data.items.forEach(function (technology) {
            var option = document.createElement("option");
            option.value = technology.id;
            option.textContent = technology.title || technology.id;
            techFilter.appendChild(option);
          });
          if (filterStatus) filterStatus.textContent = data.items.length + " technologies disponibles.";
        })
        .catch(function (error) {
          console.error("Impossible de charger le catalogue des technologies.", error);
          techFilter.disabled = true;
          if (filterStatus) filterStatus.textContent = "Le filtre par technologie est momentanément indisponible.";
        });
    };

    var loadCves = function () {
      var requestId = ++latestRequest;
      if (Date.now() >= translationBlockedUntil) translationRateLimited = false;
      var query = new URLSearchParams({ limit: "12" });
      if (techFilter.value) query.set("tech", techFilter.value);
      if (severityFilter.value) query.set("severity", severityFilter.value);
      if (signalFilter.value) query.set("filter", signalFilter.value);

      refreshButton.disabled = true;
      cveList.setAttribute("aria-busy", "true");
      cveList.replaceChildren();
      currentCards = [];
      emptyMessage.hidden = true;
      addText(cveList, "p", "feed-message", "Chargement des dernières entrées depuis CVE.now…");
      feedStatus.textContent = "Connexion à CVE.now…";
      cveCount.textContent = "Chargement des vulnérabilités…";

      fetch(apiUrl + "?" + query.toString())
        .then(function (response) {
          if (!response.ok) throw new Error("Réponse HTTP " + response.status);
          return response.json();
        })
        .then(function (data) {
          if (requestId !== latestRequest) return;
          if (!Array.isArray(data.items)) throw new Error("Le format de réponse de CVE.now est invalide.");

          cveList.replaceChildren();
          var translationPromises = [];
          var translationFailures = { count: 0 };

          data.items.forEach(function (item) {
            var card = document.createElement("article");
            card.className = "cve-card";
            addText(card, "span", "cve-id", item.id || "CVE inconnue");

            var details = document.createElement("div");
            var title = typeof item.title === "string" && item.title.trim()
              ? item.title
              : item.id || "Vulnérabilité sans intitulé";
            var summary = typeof item.summary === "string"
              ? item.summary
              : item.summary && typeof item.summary.text === "string" ? item.summary.text : "";
            var displayText = summary.trim() || title;
            var titleElement = addText(details, "h3", "", "Traduction en cours…");
            translationPromises.push(translateField(
              titleElement,
              displayText,
              translationFailures,
              requestId
            ));

            var meta = document.createElement("div");
            meta.className = "cve-meta";
            var severity = getSeverity(item);
            if (severity) {
              var severityLabels = {
                critical: "Critique",
                high: "Élevée",
                medium: "Modérée",
                low: "Faible"
              };
              var severityClasses = {
                critical: "severity-critical",
                high: "severity-high",
                medium: "severity-medium",
                low: ""
              };
              addText(meta, "span", "severity-chip " + severityClasses[severity], severityLabels[severity]);
            } else {
              addText(meta, "span", "", "Sévérité non communiquée");
            }
            if (item.kev) addText(meta, "span", "severity-chip", "CISA KEV");
            if (item.exploit) addText(meta, "span", "severity-chip", "Exploit public signalé");

            var publishedAt = item.publishedAt || item.published;
            if (publishedAt) {
              var published = new Date(publishedAt);
              if (!isNaN(published.getTime())) {
                addText(meta, "span", "", "Publiée le " + published.toLocaleString("fr-FR"));
              }
            }

            var firstSeenAt = item.firstSeenAt || item.updatedAt || item.modifiedAt || item.modified;
            if (firstSeenAt) {
              var firstSeen = new Date(firstSeenAt);
              if (!isNaN(firstSeen.getTime())) {
                var seenLabel = addText(meta, "span", "", relativeTime(firstSeen));
                seenLabel.title = "Repérée le " + firstSeen.toLocaleString("fr-FR");
              }
            }
            details.appendChild(meta);
            card.appendChild(details);

            var link = document.createElement("a");
            link.className = "cve-more";
            link.href = "https://cve.now/" + encodeURIComponent(item.id || "");
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Voir la fiche ↗";
            card.appendChild(link);
            cveList.appendChild(card);

            var product = typeof item.product === "string" ? item.product : "";
            var searchText = [
              item.id,
              title,
              summary,
              product,
              item.vendor,
              Array.isArray(item.tech) ? item.tech.map(function (entry) {
                return typeof entry === "string" ? entry : entry.title || entry.slug || "";
              }).join(" ") : ""
            ].join(" ").toLocaleLowerCase("fr-FR");
            currentCards.push({ card: card, searchText: searchText });
          });

          applySearch();
          return Promise.all(translationPromises).then(function () {
            if (requestId !== latestRequest) return;
            var loadedAt = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
            feedStatus.textContent = "CVE.now actualisé à " + loadedAt + " · " +
              data.items.length + " vulnérabilité(s) chargée(s).";
            if (translationFailures.count) {
              feedStatus.textContent += " " + translationFailures.count +
                " traduction(s) indisponible(s) ; le texte d’origine reste affiché.";
            }
            if (translationRateLimited) {
              feedStatus.textContent += " Le débit du service de traduction est limité ; réessayez dans quelques minutes.";
            }
          });
        })
        .catch(function (error) {
          if (requestId !== latestRequest) return;
          cveList.replaceChildren();
          var message = document.createElement("p");
          message.className = "feed-message feed-message-error";
          message.setAttribute("role", "alert");
          message.textContent = "Impossible de charger les vulnérabilités depuis CVE.now (" +
            error.message + "). Réessayez plus tard ou consultez directement la source.";
          cveList.appendChild(message);
          feedStatus.textContent = "La connexion à CVE.now a échoué.";
          cveCount.textContent = "Le chargement des vulnérabilités a échoué.";
        })
        .then(function () {
          if (requestId !== latestRequest) return;
          cveList.setAttribute("aria-busy", "false");
          refreshButton.disabled = false;
        });
    };

    techFilter.addEventListener("change", loadCves);
    severityFilter.addEventListener("change", loadCves);
    signalFilter.addEventListener("change", loadCves);
    searchFilter.addEventListener("input", applySearch);
    clearFiltersButton.addEventListener("click", function () {
      techFilter.value = "";
      severityFilter.value = "";
      signalFilter.value = "";
      searchFilter.value = "";
      loadCves();
    });
    refreshButton.addEventListener("click", loadCves);
    loadTechnologies();
    loadCves();
  }
});
