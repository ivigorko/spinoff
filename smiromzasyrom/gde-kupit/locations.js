(() => {
  const entries = [
    {
      id: "krasnodar",
      city: "Краснодар",
      region: "Краснодарский край",
      name: "Фирменная сырная лавка",
      street: "ул. Красная, 176/5",
      directions: "ТК «Центр города», Фермерский дворик, павильон № 18",
      hours: "Ежедневно с 10:00 до 20:00",
      lat: 45.045550,
      lon: 38.979844,
      route: "https://yandex.ru/maps/?rtext=~45.045550%2C38.979844",
      story: "Выбирайте авторские сыры в нашей лавке на Красной.",
      picture: "cheeses.webp",
      alt: "Авторские сыры сыроварни на деревянной доске",
      caption: "Авторские сыры «С миром за сыром»",
      inset: "korova-board.webp",
      insetAlt: "Сыр «Корова на сене»",
      photoPosition: "52% 54%"
    },
    {
      id: "plotinnoe",
      city: "Плотинное",
      region: "Крым",
      name: "Лавка при сыроварне",
      street: "Бахчисарайский район, с. Плотинное, ул. Ленина",
      directions: "",
      hours: "Ежедневно с 10:00 до 20:00",
      lat: 44.581914,
      lon: 33.950982,
      route: "https://yandex.ru/maps/?rtext=~44.581914%2C33.950982",
      tour: "https://smiromzasyrom.ru/ekskursii/",
      story: "В сыроварне можно купить сыры и записаться на экскурсию с дегустацией.",
      picture: "cellar.webp",
      alt: "Деревянные стеллажи с головками сыра в погребе",
      caption: "Сырные погреба в Плотинном",
      inset: "creamery.webp",
      insetAlt: "Вход в сыроварню в Плотинном",
      photoPosition: "57% 49%"
    }
  ];

  function normalize(value) {
    return String(value ?? "").toLocaleLowerCase("ru").replaceAll("ё", "е")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  function matches(stores, query) {
    const words = normalize(query).split(" ").filter(Boolean);
    if (!words.length) return stores;
    return stores.filter((store) => {
      const searchable = normalize([store.city, store.region, store.name, store.street, store.directions].join(" "));
      return words.every((word) => searchable.includes(word));
    });
  }

  function closest(stores, latitude, longitude) {
    const radians = (value) => value * Math.PI / 180;
    function distanceScore(store) {
      const dlat = radians(store.lat - latitude);
      const dlon = radians(store.lon - longitude);
      return Math.sin(dlat / 2) ** 2 + Math.cos(radians(latitude)) *
        Math.cos(radians(store.lat)) * Math.sin(dlon / 2) ** 2;
    }
    return stores.reduce((best, store) => {
      if (!Number.isFinite(store.lat) || !Number.isFinite(store.lon)) return best;
      return !best || distanceScore(store) < distanceScore(best) ? store : best;
    }, null);
  }

  function formatResults(count) {
    const rule = new Intl.PluralRules("ru").select(count);
    const names = { one: "адрес", few: "адреса", many: "адресов" };
    return count + " " + (names[rule] ?? "адреса");
  }

  const data = {
    entries: Object.freeze(entries.map(Object.freeze)),
    featured: Object.freeze(["krasnodar", "plotinnoe"]),
    matches,
    closest,
    formatResults
  };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else window.cheeseStores = data;
})();
