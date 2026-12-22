
(() => {
  const main = document.querySelector("#store-main");
  const { entries, featured, matches, closest, formatResults } = window.cheeseStores;
  const variant = main.dataset.variant;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact = window.matchMedia("(max-width: 760px)");
  const actionUrl = "https://smiromzasyrom.ru/about/delivery/";
  const get = (selector) => main.querySelector(selector);
  const findStore = (id) => entries.find((entry) => entry.id === id);
  const initial = variant === "visit" ? "plotinnoe" : featured[0];

  const state = {
    query: "",
    results: entries,
    selected: initial,
    optionIndex: -1,
    showOptions: false,
    view: "list",
    cardOpen: true
  };
  const searchBlock = get("[data-search]");
  searchBlock.innerHTML =
    '<form class="place-search" role="search" aria-label="Поиск магазина">' +
    '<label class="sr-only" for="place-query">Город, улица или магазин</label>' +
    '<div class="place-field"><span class="icon icon-search" aria-hidden="true"></span>' +
    '<input id="place-query" type="text" role="combobox" aria-autocomplete="list" aria-controls="place-options" aria-expanded="false" ' +
    'autocomplete="off" enterkeyhint="search" placeholder="Город, улица или магазин">' +
    '<button class="clear-query" type="button" aria-label="Очистить поиск" hidden>' +
    '<span class="icon icon-close" aria-hidden="true"></span></button></div>' +
    '<ul class="place-options" id="place-options" role="listbox" aria-label="Подсказки" hidden></ul></form>';

  const field = get("#place-query");
  const searchForm = get(".place-search");
  const options = get("#place-options");
  const clear = get(".clear-query");
  const announce = get("[data-announcer]");
  const quick = get("[data-quick]");
  const list = get("[data-list]");
  const detail = get("[data-detail]");
  const pins = get("[data-atlas-pins]");
  const story = get("[data-story-picture]");
  const storyMedia = get("[data-story-media]");
  const storyCaption = get("[data-story-caption]");
  const storyInset = get("[data-story-inset]");
  const storyControls = get("[data-story-controls]");
  const viewButtons = get("[data-map-switch]");
  const streetMapElement = get("[data-street-map]");
  let streetMap = null;
  let lastPhoto = null;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const icon = (name) => '<span class="icon icon-' + name + '" aria-hidden="true"></span>';

  function emptyState() {
    return '<div class="empty-result"><h2>Адрес не найден</h2>' +
      '<p>Проверьте название города или посмотрите условия доставки.</p>' +
      '<a class="text-link" href="' + actionUrl + '">Условия доставки</a></div>';
  }

  function storeHeading(store) {
    return escapeHtml(store.name);
  }

  function addressContent(store) {
    return '<div class="place-data"><span class="icon icon-pin" aria-hidden="true"></span>' +
      '<div><p>' + escapeHtml(store.street) + '</p>' +
      (store.directions ? '<p class="place-directions">' + escapeHtml(store.directions) + '</p>' : '') + '</div></div>' +
      '<div class="place-data"><span class="icon icon-clock" aria-hidden="true"></span><p>' +
      escapeHtml(store.hours) + '</p></div>';
  }

  function actions(store, { includeTour = true } = {}) {
    return '<div class="place-actions"><a class="control control-primary route-link" href="' + escapeHtml(store.route) +
      '" aria-label="Построить маршрут, ' + escapeHtml(store.city) + '" target="_blank" rel="noopener noreferrer">' +
      icon("route") + 'Построить маршрут</a>' +
      (includeTour && store.tour ? '<a class="tour-link text-link" href="' + escapeHtml(store.tour) + '">Экскурсии</a>' : '') +
      '</div>';
  }

  function renderOptions() {
    const displayed = state.results.slice(0, 7);
    const open = state.showOptions && field.value.trim() !== "" && displayed.length > 0;
    options.hidden = !open;
    field.setAttribute("aria-expanded", String(open));
    field.removeAttribute("aria-activedescendant");
    clear.hidden = !field.value;
    if (!open) return;
    options.innerHTML = displayed.map((store, index) => {
      const active = index === state.optionIndex;
      return '<li id="place-option-' + index + '" role="option" aria-selected="' + active +
        '" data-option="' + escapeHtml(store.id) + '">' + icon("pin") +
        '<span><strong>' + escapeHtml(store.city) + '</strong><small>' +
        escapeHtml(store.name) + ' · ' + escapeHtml(store.street) + '</small></span></li>';
    }).join("");
    if (state.optionIndex >= 0) field.setAttribute("aria-activedescendant", "place-option-" + state.optionIndex);
  }

  function renderQuick() {
    if (!quick) return;
    if (!quick.children.length) {
      const quickStores = featured.map(findStore).filter(Boolean);
      for (const store of quickStores) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "place-pick";
        button.dataset.pick = store.id;
        button.textContent = store.city;
        button.addEventListener("click", () => choose(store.id, { clearFilter: true }));
        quick.append(button);
      }
    }
    for (const button of quick.children) {
      button.setAttribute("aria-pressed", String(button.dataset.pick === state.selected));
    }
  }

  function renderDetail(store) {
    if (!detail) return;
    if (!store) {
      detail.innerHTML = emptyState();
      return;
    }
    const storyCopy = variant === "visit" && store.story ? '<p class="story-intro">' + escapeHtml(store.story) + '</p>' : "";
    detail.innerHTML = '<p class="detail-city">' + escapeHtml(store.city) + '</p>' +
      '<h2>' + storeHeading(store) + '</h2>' + addressContent(store) + actions(store) + storyCopy;
  }

  function renderAtlas() {
    if (!pins) return;
    const [west, south, east, north] = window.cheeseMapExtent;
    const mercator = (degrees) => Math.asinh(Math.tan(degrees * Math.PI / 180));
    const height = mercator(north) - mercator(south);
    if (!pins.children.length) {
      for (const store of entries) {
        const { lat, lon } = store;
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < south || lat > north || lon < west || lon > east) {
          continue;
        }
        const x = (lon - west) / (east - west) * 100;
        const y = (mercator(north) - mercator(lat)) / height * 100;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "atlas-pin" + (x > 70 ? " atlas-pin-east" : "");
        button.setAttribute("aria-label", store.city + ", " + store.name);
        button.dataset.point = store.id;
        button.style.setProperty("--pin-x", x + "%");
        button.style.setProperty("--pin-y", y + "%");
        button.innerHTML = '<span class="atlas-pin-stamp"><img src="./assets/brand-cheese.png" alt="" width="22" height="22"></span>' +
          '<span class="atlas-pin-city">' + escapeHtml(store.city) + '</span>';
        button.addEventListener("click", () => {
          choose(store.id);
          if (compact.matches) detail.scrollIntoView({ block: "nearest", behavior: motion.matches ? "instant" : "smooth" });
        });
        pins.append(button);
      }
    }
    const crowded = state.results.length > 6;
    const visible = crowded
      ? state.results.filter((store) => featured.includes(store.id) || store.id === state.selected)
      : state.results;
    const resultIds = new Set(visible.map((store) => store.id));
    get("[data-atlas-legend]").textContent = crowded
      ? "Уточните город, чтобы увидеть остальные точки"
      : "Крым и Краснодарский край";
    for (const button of pins.children) {
      const active = button.dataset.point === state.selected;
      button.hidden = !resultIds.has(button.dataset.point);
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    }
  }

  function renderList(store) {
    if (!list) return;
    const focused = document.activeElement?.dataset?.selectPlace;
    get("[data-result-heading]").textContent = formatResults(state.results.length);
    if (!state.results.length) {
      list.innerHTML = emptyState();
      return;
    }
    list.innerHTML = state.results.map((entry) => {
      const active = entry.id === store?.id;
      const expanded = active && state.cardOpen;
      const id = "store-result-" + escapeHtml(entry.id);
      return '<article class="store-result' + (active ? ' current-result' : '') + '">' +
        '<button class="result-button" data-select-place="' + escapeHtml(entry.id) +
        '" aria-expanded="' + expanded + '" aria-controls="' + id + '" type="button">' +
        '<span class="result-pin">' + icon("pin") + '</span>' +
        '<span class="result-button-label"><strong>' + escapeHtml(entry.city) +
        '</strong><small>' + storeHeading(entry) + '</small></span>' +
        icon("down") + '</button><div class="result-address" id="' + id + '"' +
        (expanded ? '>' + addressContent(entry) + actions(entry) : ' hidden>') + '</div></article>';
    }).join("");
    if (focused) {
      [...list.querySelectorAll("[data-select-place]")].find((button) => button.dataset.selectPlace === focused)
        ?.focus({ preventScroll: true });
    }
    get("[data-map-detail]").innerHTML = !store ? emptyState() :
      '<h2>' + escapeHtml(store.city) + '</h2><p>' + escapeHtml(store.street) + '</p>' + actions(store, { includeTour: false });
  }

  function renderStory(store) {
    if (!story) return;
    storyControls.hidden = state.results.length < 2;
    // Keep the same picture in the empty state so the search layout stays in place.
    const feature = store ?? findStore(initial);
    if (feature.id === lastPhoto) return;
    lastPhoto = feature.id;
    const old = storyMedia.firstElementChild;
    const picture = document.createElement("img");
    picture.src = "./assets/" + (feature.picture ?? "cheeses.webp");
    picture.alt = feature.alt ?? "Авторские сыры сыроварни «С миром за сыром»";
    picture.width = 1320;
    picture.height = 820;
    picture.style.objectPosition = feature.photoPosition ?? "center";
    picture.className = "story-photo";
    if (old && !motion.matches) {
      old.classList.add("leaving-photo");
      old.setAttribute("aria-hidden", "true");
      old.addEventListener("animationend", () => old.remove(), { once: true });
    } else {
      old?.remove();
    }
    storyMedia.prepend(picture);
    storyInset.hidden = !feature.inset;
    if (feature.inset) {
      storyInset.src = "./assets/" + feature.inset;
      storyInset.alt = feature.insetAlt;
    }
    storyCaption.innerHTML = '<span class="eyebrow-rule" aria-hidden="true"></span>' +
      escapeHtml(feature.caption ?? "Сыры «С миром за сыром»");
  }

  function syncMap(pan = false) {
    if (!streetMapElement || (compact.matches && state.view !== "map")) return;
    if (!streetMap && window.L) {
      streetMap = window.createCheeseStreetMap(streetMapElement, {
        bounds: window.cheeseMapExtent,
        status: get("[data-map-status]"),
        onSelect: (id) => choose(id, { pan: false })
      });
    }
    if (streetMap) {
      streetMap.reflow();
      streetMap.sync(state.results, state.selected, pan);
    }
  }

  function render({ pan = false } = {}) {
    const selected = state.results.find((store) => store.id === state.selected);
    renderOptions();
    renderQuick();
    renderDetail(selected);
    renderAtlas();
    renderList(selected);
    renderStory(selected);
    syncMap(pan);
  }

  function choose(id, { clearFilter = false, pan = true, updateField = false } = {}) {
    const store = findStore(id);
    if (!store) return;
    const query = updateField ? store.city : clearFilter ? "" : state.query;
    state.query = query;
    field.value = query;
    state.results = matches(entries, query);
    state.selected = id;
    state.cardOpen = true;
    state.showOptions = false;
    state.optionIndex = -1;
    render({ pan });
    announce.textContent = store.city + ". " + store.name + ". " + store.street;
  }

  function updateSearch({ showOptions = true } = {}) {
    state.query = field.value;
    state.results = matches(entries, state.query);
    if (!state.results.some((store) => store.id === state.selected)) {
      state.selected = state.results[0]?.id ?? null;
    }
    state.cardOpen = true;
    state.showOptions = showOptions;
    state.optionIndex = -1;
    render();
    announce.textContent = state.results.length
      ? "Найдено " + formatResults(state.results.length)
      : "По запросу ничего не найдено";
  }

  function hideOptions() {
    state.showOptions = false;
    state.optionIndex = -1;
    renderOptions();
  }

  function moveStory(delta) {
    const count = state.results.length;
    if (count < 2) return;
    const current = state.results.findIndex((store) => store.id === state.selected);
    const nextIndex = (current + delta + count) % count;
    choose(state.results[nextIndex].id);
  }

  field.addEventListener("input", () => updateSearch());
  field.addEventListener("focus", () => {
    state.showOptions = true;
    renderOptions();
  });
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const store = state.results[Math.max(0, state.optionIndex)];
    if (store && field.value.trim()) choose(store.id, { updateField: true });
    else hideOptions();
  });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideOptions();
      return;
    }
    if ((event.key !== "ArrowDown" && event.key !== "ArrowUp") || !state.results.length || !field.value.trim()) return;
    event.preventDefault();
    const count = Math.min(state.results.length, 7);
    const current = state.optionIndex;
    const step = event.key === "ArrowDown" ? 1 : -1;
    state.optionIndex = current === -1 ? (step > 0 ? 0 : count - 1) : (current + count + step) % count;
    state.showOptions = true;
    renderOptions();
    options.children[state.optionIndex]?.scrollIntoView({ block: "nearest" });
  });
  options.addEventListener("mousedown", (event) => event.preventDefault());
  options.addEventListener("click", (event) => {
    const pick = event.target.closest("[data-option]");
    if (pick) choose(pick.dataset.option, { updateField: true });
  });
  clear.addEventListener("click", () => {
    field.value = "";
    state.selected = initial;
    updateSearch({ showOptions: false });
    field.focus();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!searchForm.contains(event.target)) hideOptions();
  });
  searchForm.addEventListener("focusout", (event) => {
    if (!searchForm.contains(event.relatedTarget)) hideOptions();
  });

  list?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-select-place]");
    if (!button) return;
    if (button.dataset.selectPlace === state.selected) {
      state.cardOpen = !state.cardOpen;
      renderList(findStore(state.selected));
    } else {
      choose(button.dataset.selectPlace);
    }
  });

  function setMapView() {
    get(".locator-views").dataset.view = state.view;
    const showingMap = state.view === "map";
    viewButtons.setAttribute("aria-pressed", String(showingMap));
    viewButtons.querySelector("[data-switch-label]").textContent = showingMap ? "Списком" : "На карте";
    viewButtons.firstElementChild.className = "icon icon-" + (showingMap ? "list" : "map");
    if (showingMap) requestAnimationFrame(() => syncMap());
  }
  if (viewButtons) {
    setMapView();
    viewButtons.addEventListener("click", () => {
      state.view = state.view === "map" ? "list" : "map";
      setMapView();
    });
    compact.addEventListener("change", () => syncMap());
    get("[data-map-overview]").addEventListener("click", () => {
      if (field.value) {
        field.value = "";
        updateSearch({ showOptions: false });
      }
      streetMap?.showAll();
    });
  }

  const near = get("[data-near]");
  if (near) {
    const message = get("[data-geo-status]");
    function report(text) {
      message.textContent = text;
      message.hidden = false;
    }
    near.addEventListener("click", () => {
      if (!navigator.geolocation) {
        report("Геолокация недоступна. Введите город или улицу.");
        return;
      }
      near.disabled = true;
      report("Определяем местоположение…");
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          near.disabled = false;
          const store = closest(entries, coords.latitude, coords.longitude);
          if (!store) {
            report("Добавленных адресов пока нет.");
            return;
          }
          choose(store.id, { updateField: true });
          report("Ближайший из добавленных адресов — " + store.city + ".");
        },
        () => {
          near.disabled = false;
          report("Местоположение недоступно. Введите город или улицу.");
        },
        { timeout: 6500, maximumAge: 60000 }
      );
    });
  }

  if (story) {
    get("[data-prev]").addEventListener("click", () => moveStory(-1));
    get("[data-next]").addEventListener("click", () => moveStory(1));
    let touch = null;
    const visual = story.querySelector(".visit-visual");
    visual.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" || event.target.closest("button")) return;
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    visual.addEventListener("pointerup", (event) => {
      if (!touch || event.pointerId !== touch.id) return;
      const dx = event.clientX - touch.x;
      const dy = event.clientY - touch.y;
      touch = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) moveStory(dx < 0 ? 1 : -1);
    });
    visual.addEventListener("pointercancel", () => { touch = null; });
  }

  render();
})();
