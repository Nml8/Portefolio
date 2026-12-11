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

  var cveList = document.getElementById("cve-list");
  var refreshButton = document.getElementById("refresh-cves");
  var feedStatus = document.getElementById("feed-status");

  if (cveList && refreshButton && feedStatus) {
    var apiUrl = "https://services.nvd.nist.gov/rest/json/cves/2.0";
    var dateFormat = function (date) {
      return date.toISOString().replace(/\.\d{3}Z$/, ".000Z");
    };

    var addText = function (parent, tag, className, value) {
      var element = document.createElement(tag);
      if (className) element.className = className;
      element.textContent = value;
      parent.appendChild(element);
      return element;
    };

    var loadCves = function () {
      var end = new Date();
      var start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
      var query = new URLSearchParams({
        pubStartDate: dateFormat(start),
        pubEndDate: dateFormat(end),
        resultsPerPage: "8"
      });

      refreshButton.disabled = true;
      cveList.setAttribute("aria-busy", "true");
      cveList.replaceChildren();
      addText(cveList, "p", "feed-message", "Chargement des données depuis l’API NVD…");
      feedStatus.textContent = "Connexion à l’API NVD…";

      fetch(apiUrl + "?" + query.toString())
        .then(function (response) {
          if (!response.ok) throw new Error("Réponse HTTP " + response.status);
          return response.json();
        })
        .then(function (data) {
          if (!data.vulnerabilities || !Array.isArray(data.vulnerabilities)) {
            throw new Error("Le format de réponse de la NVD est inattendu.");
          }

          cveList.replaceChildren();
          if (data.vulnerabilities.length === 0) {
            addText(cveList, "p", "feed-message", "Aucune CVE publiée dans cette période.");
          }

          data.vulnerabilities.forEach(function (item) {
            var cve = item.cve;
            var card = document.createElement("article");
            card.className = "cve-card";

            addText(card, "span", "cve-id", cve.id);
            var details = document.createElement("div");
            var description = (cve.descriptions || []).find(function (entry) {
              return entry.lang === "fr";
            }) || (cve.descriptions || []).find(function (entry) {
              return entry.lang === "en";
            });
            addText(details, "h3", "", description ? description.value : "Aucune description disponible.");

            var meta = document.createElement("div");
            meta.className = "cve-meta";
            var published = cve.published ? new Date(cve.published) : null;
            addText(meta, "span", "", published && !isNaN(published.getTime())
              ? "Publiée le " + published.toLocaleDateString("fr-FR")
              : "Date indisponible");

            var metrics = cve.metrics || {};
            var severityMetric = (metrics.cvssMetricV40 || [])[0] ||
              (metrics.cvssMetricV31 || [])[0] ||
              (metrics.cvssMetricV30 || [])[0] ||
              (metrics.cvssMetricV2 || [])[0];
            if (severityMetric && severityMetric.cvssData) {
              var severity = severityMetric.cvssData.baseSeverity || severityMetric.baseSeverity;
              if (severity) {
                var severityClass = severity === "CRITICAL" ? "severity-critical" :
                  severity === "HIGH" ? "severity-high" :
                  severity === "MEDIUM" ? "severity-medium" : "";
                addText(meta, "span", "severity-chip " + severityClass, severity);
              }
            }
            details.appendChild(meta);
            card.appendChild(details);

            var link = document.createElement("a");
            link.className = "cve-more";
            link.href = "https://nvd.nist.gov/vuln/detail/" + encodeURIComponent(cve.id);
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Voir la fiche ↗";
            card.appendChild(link);
            cveList.appendChild(card);
          });

          var loadedAt = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
          feedStatus.textContent = "Données NVD actualisées à " + loadedAt + " · " + data.totalResults + " CVE dans la période.";
        })
        .catch(function (error) {
          cveList.replaceChildren();
          var message = document.createElement("p");
          message.className = "feed-message feed-message-error";
          message.setAttribute("role", "alert");
          message.textContent = "Impossible de charger les CVE depuis l’API NVD (" + error.message + "). Réessayez plus tard ou consultez directement la base NVD.";
          cveList.appendChild(message);
          feedStatus.textContent = "La connexion à la source NVD a échoué.";
        })
        .then(function () {
          cveList.setAttribute("aria-busy", "false");
          refreshButton.disabled = false;
        });
    };

    refreshButton.addEventListener("click", loadCves);
    loadCves();
  }
});
