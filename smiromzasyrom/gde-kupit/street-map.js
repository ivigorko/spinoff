window.createCheeseStreetMap = function (element, { bounds, status, onSelect }) {
  const L = window.L;
  const [west, south, east, north] = bounds;
  const coverage = L.latLngBounds([south, west], [north, east]);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const map = L.map(element, {
    zoomControl: false,
    scrollWheelZoom: false,
    minZoom: 5,
    maxZoom: 18,
    attributionControl: true
  });
  L.control.zoom({ position: "bottomright", zoomInTitle: "Приблизить", zoomOutTitle: "Отдалить" }).addTo(map);
  map.attributionControl.setPrefix(false);

  const overviewPane = map.createPane("regionalOverview");
  overviewPane.style.zIndex = "180";
  L.imageOverlay("./assets/map-overview.webp", coverage, {
    pane: "regionalOverview",
    alt: "Обзорная карта",
    attribution: "Геоданные Natural Earth"
  }).addTo(map);

  let tilesReady = false;
  let tilesUnavailable = window.location.protocol === "file:";
  const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxNativeZoom: 18,
    minZoom: 5,
    keepBuffer: 2,
    referrerPolicy: "strict-origin-when-cross-origin",
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  });
  street.on("tileload", () => {
    if (tilesReady) return;
    tilesReady = true;
    tilesUnavailable = false;
    status.hidden = true;
    map.setMaxZoom(18);
  });
  street.on("loading", () => {
    tilesReady = false;
  });
  street.on("load", () => {
    if (!tilesReady && !element.querySelector(".leaflet-tile-loaded")) {
      tilesUnavailable = true;
      status.hidden = false;
      map.setMaxZoom(8);
    }
  });
  if (tilesUnavailable) {
    status.hidden = false;
    map.setMaxZoom(8);
  } else {
    street.addTo(map);
  }

  const makeClusterIcon = (cluster) => L.divIcon({
    className: "cheese-cluster",
    html: "<span>" + cluster.getChildCount() + "</span>",
    iconSize: [42, 42]
  });
  const clusterLayer = typeof L.markerClusterGroup === "function"
    ? L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 49, iconCreateFunction: makeClusterIcon })
    : L.layerGroup();
  clusterLayer.addTo(map);

  let plotted = [];
  let plottedKey = "";
  let picked = "";
  const markers = new Map();

  function markerIcon(isCurrent) {
    return L.divIcon({
      className: isCurrent ? "cheese-marker highlighted" : "cheese-marker",
      html: '<img src="./assets/brand-cheese.png" alt="" height="20" width="20">',
      iconSize: [39, 39],
      iconAnchor: [20, 38],
      tooltipAnchor: [0, -36]
    });
  }

  function showAll() {
    if (plotted.length > 1) {
      map.fitBounds(plotted.map((store) => [store.lat, store.lon]), { padding: [46, 56], maxZoom: 11, animate: false });
    } else if (plotted.length === 1) {
      const [store] = plotted;
      map.setView([store.lat, store.lon], tilesUnavailable ? 8 : 13, { animate: false });
    } else {
      map.fitBounds(coverage, { padding: [10, 10], animate: false });
    }
  }

  function setLocations(stores, selectedId, pan) {
    plotted = stores.filter((store) => Number.isFinite(store.lat) && Number.isFinite(store.lon));
    const key = plotted.map((store) => store.id).join("|");
    const updatedSet = key !== plottedKey;
    if (updatedSet) {
      plottedKey = key;
      clusterLayer.clearLayers();
      markers.clear();
      for (const store of plotted) {
        const marker = L.marker([store.lat, store.lon], {
          icon: markerIcon(store.id === selectedId),
          title: store.city + " · " + store.name,
          alt: store.city + ", " + store.name,
          riseOnHover: true
        });
        const label = document.createElement("span");
        label.textContent = store.city + " · " + store.name;
        marker.bindTooltip(label, { direction: "top" });
        marker.on("click", () => onSelect(store.id));
        markers.set(store.id, marker);
        clusterLayer.addLayer(marker);
      }
    } else if (selectedId !== picked) {
      markers.get(picked)?.setIcon(markerIcon(false));
      markers.get(selectedId)?.setIcon(markerIcon(true));
    }
    picked = selectedId;
    const selected = plotted.find((store) => store.id === selectedId);
    if (selected && pan) {
      const focusZoom = tilesUnavailable ? 8 : 13;
      map.setView([selected.lat, selected.lon], focusZoom, {
        animate: !reducedMotion.matches && map.getZoom() >= 8
      });
    } else if (updatedSet) {
      showAll();
    }
  }

  map.fitBounds(coverage, { animate: false });
  return {
    sync: setLocations,
    showAll,
    reflow: () => map.invalidateSize({ pan: false })
  };
};
