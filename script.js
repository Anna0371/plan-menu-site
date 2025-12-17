/* === НАСТРОЙКИ ДАННЫХ === */
let data = JSON.parse(localStorage.getItem("menuApp_v2") || "{}");

if (!data.products) data.products = [];
if (!data.recipes) data.recipes = {};
if (!data.menus) data.menus = {1: {}, 2: {}, 3: {}};
if (!data.currentWeek) data.currentWeek = 1;

const days = ["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"];
const stores = ["Пятёрочка","Магнит","Вкусвилл","Глобус","Метро","Чижик"];

/* === ВСПОМОГАТЕЛЬНЫЕ === */
function saveData() {
  localStorage.setItem("menuApp_v2", JSON.stringify(data));
}

function showNotification(text) {
  const n = document.getElementById("notification");
  n.textContent = text;
  n.classList.add("show");
  n.style.display = "block";
  setTimeout(() => n.classList.remove("show"), 2000);
  setTimeout(() => (n.style.display = "none"), 2300);
}


/* === НАВИГАЦИЯ === */
const tabs = document.querySelectorAll(".tab");
const sections = document.querySelectorAll("section");

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    sections.forEach(s => s.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

/* === ПРОДУКТЫ === */
const productList = document.getElementById("productList");
const addProductBtn = document.getElementById("addProductBtn");
const productInput = document.getElementById("productInput");

addProductBtn.addEventListener("click", () => {
  const name = productInput.value.trim();
  if (!name) return;
  if (!data.products.some(p => p.name === name)) {
    data.products.push({ name, home: false, fromRecipe: null });
    saveData();
    renderProducts();
    showNotification(`✅ Добавлено: ${name}`);
  }
  productInput.value = "";
});

function renderProducts(filter = "all") {
  productList.innerHTML = "";
  data.products.forEach(p => {
    if (filter === "needed" && p.home) return;
    if (filter === "home" && !p.home) return;

    const div = document.createElement("div");
    div.className = "product-item";

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = p.home;
    box.onchange = () => {
      p.home = box.checked;
      saveData();
      renderShopping();
      showNotification("✅ Обновлено");
    };

    const span = document.createElement("span");
    span.textContent = p.name + (p.fromRecipe ? `  🏷 (${p.fromRecipe})` : "");

    const del = document.createElement("button");
    del.textContent = "Удалить";
    del.className = "delete";
    del.onclick = () => {
      data.products = data.products.filter(x => x !== p);
      saveData();
      renderProducts();
      renderShopping();
    };

    div.append(box, span, del);
    productList.append(div);
  });
}

/* === ФИЛЬТР ПРОДУКТОВ === */
document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProducts(btn.dataset.filter);
  });
});

/* === РЕЦЕПТЫ === */
const recipeList = document.getElementById("recipeList");
const addRecipeBtn = document.getElementById("addRecipeBtn");

addRecipeBtn.addEventListener("click", () => {
  const input = document.getElementById("newRecipeName");
  const name = input.value.trim();
  if (!name || data.recipes[name]) return;
  data.recipes[name] = [];
  saveData();
  renderRecipes();
  renderMenu();
  input.value = "";
});

function renderRecipes() {
  recipeList.innerHTML = "";
  for (let name in data.recipes) {
    const card = document.createElement("div");
    card.className = "recipe-card";

    const head = document.createElement("div");
    head.className = "recipe-header";

    const h3 = document.createElement("h3");
    h3.textContent = name;

    const del = document.createElement("button");
    del.textContent = "❌";
    del.className = "delete";
    del.onclick = () => {
      delete data.recipes[name];
      saveData();
      renderRecipes();
      renderMenu();
      showNotification("🗑 Удалено");
    };

    head.append(h3, del);

    const body = document.createElement("div");
    body.className = "recipe-body";

    const input = document.createElement("input");
    input.placeholder = "Добавь ингредиент...";
    const add = document.createElement("button");
    add.textContent = "➕";

    const ul = document.createElement("ul");
    ul.className = "ingredient-list";

    const update = () => {
      ul.innerHTML = "";
      data.recipes[name].forEach(ing => {
        const li = document.createElement("li");
        li.textContent = ing;
        const b = document.createElement("button");
        b.textContent = "❌";
        b.onclick = () => {
          data.recipes[name] = data.recipes[name].filter(i => i !== ing);
          saveData();
          update();
          renderProducts();
        };
        li.appendChild(b);
        ul.appendChild(li);
      });
    };

    add.onclick = () => {
      const val = input.value.trim();
      if (!val) return;
      if (!data.recipes[name].includes(val)) {
        data.recipes[name].push(val);
        if (!data.products.some(p => p.name === val)) {
          data.products.push({ name: val, home: false, fromRecipe: name });
        }
        saveData();
        update();
        renderProducts();
        renderShopping();
      }
      input.value = "";
    };

    const addToList = document.createElement("button");
    addToList.textContent = "🛒 Добавить в покупки";
    addToList.className = "main-btn";
    addToList.onclick = () => {
      data.recipes[name].forEach(ing => {
        if (!data.products.some(p => p.name === ing)) {
          data.products.push({ name: ing, home: false, fromRecipe: name });
        }
      });
      saveData();
      renderProducts();
      renderShopping();
      showNotification("✅ Добавлено в покупки");
    };

    update();
    body.append(input, add, ul, addToList);
    card.append(head, body);
    head.addEventListener("click", e => {
      if (e.target.tagName !== "BUTTON") card.classList.toggle("active");
    });
    recipeList.append(card);
  }
}

/* === МЕНЮ НЕДЕЛИ === */
const menuTable = document.querySelector("#menuTable tbody");
document.querySelectorAll(".week-btn").forEach(b => {
  b.addEventListener("click", () => {
    document.querySelectorAll(".week-btn").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    data.currentWeek = +b.dataset.week;
    saveData();
    renderMenu();
  });
});

function renderMenu() {
  menuTable.innerHTML = "";
  const weekMenu = data.menus[data.currentWeek] || {};
  days.forEach(day => {
    const row = menuTable.insertRow();
    row.insertCell().textContent = day;
    for (let i = 0; i < 4; i++) {
      const cell = row.insertCell();
      const select = document.createElement("select");

      const optEmpty = document.createElement("option");
      optEmpty.value = "";
      optEmpty.textContent = "—";
      select.append(optEmpty);

      for (let r in data.recipes) {
        const opt = document.createElement("option");
        opt.value = r;
        opt.textContent = r;
        select.append(opt);
      }

      if (weekMenu[day] && weekMenu[day][i]) select.value = weekMenu[day][i];
      select.onchange = () => {
        if (!data.menus[data.currentWeek][day]) data.menus[data.currentWeek][day] = [];
        data.menus[data.currentWeek][day][i] = select.value;
        saveData();
        renderShopping();
      };
      cell.append(select);
    }
  });
}

/* === СПИСОК ПОКУПОК === */
function renderShopping() {
  const list = document.getElementById("shoppingList");
  list.innerHTML = "";
  const products = data.products.filter(p => !p.home);
  products.forEach(p => {
    const div = document.createElement("div");
    div.className = "shopping-item";
    div.textContent = p.name;
    list.append(div);
  });
}

document.getElementById("clearShoppingBtn").addEventListener("click", () => {
  data.products.forEach(p => (p.home = true));
  saveData();
  renderProducts();
  renderShopping();
});

document.getElementById("goToPricesBtn").addEventListener("click", () => {
  tabs.forEach(t => t.classList.remove("active"));
  sections.forEach(s => s.classList.remove("active"));
  document.querySelector('[data-tab="prices"]').classList.add("active");
  document.getElementById("prices").classList.add("active");
  generatePrices();
});

/* === ЦЕНЫ 2.0 === */
function generatePrices() {
  const acc = document.getElementById("accordion");
  const totals = document.getElementById("totalPrices");
  acc.innerHTML = "";
  totals.innerHTML = "";

  // Загружаем сохранённые цены из localStorage
  const savedPrices = JSON.parse(localStorage.getItem("storePrices_v2") || "{}");
  const needed = data.products.filter(p => !p.home);
  const storeTotals = {};

  stores.forEach(s => (storeTotals[s] = 0));

  needed.forEach(prod => {
    const item = document.createElement("div");
    item.className = "accordion-item";

    const head = document.createElement("div");
    head.className = "accordion-header";
    head.textContent = prod.name;
    const body = document.createElement("div");
    body.className = "accordion-body";

    const pricesForProduct = savedPrices[prod.name] || {};

    stores.forEach(store => {
      const line = document.createElement("div");
      line.textContent = `${store}: `;
      const input = document.createElement("input");
      input.type = "number";
      input.placeholder = "₽";
      input.value = pricesForProduct[store] || "";
      input.oninput = () => {
        if (!savedPrices[prod.name]) savedPrices[prod.name] = {};
        const value = parseFloat(input.value);
        if (value) savedPrices[prod.name][store] = value;
        else delete savedPrices[prod.name][store];
        localStorage.setItem("storePrices_v2", JSON.stringify(savedPrices));
        highlightLowest(prod.name);
        updateTotals();
      };
      line.appendChild(input);
      body.appendChild(line);
    });

    item.append(head, body);
    head.onclick = () => item.classList.toggle("active");
    acc.appendChild(item);
  });

  function highlightLowest(productName) {
    const item = [...document.querySelectorAll(".accordion-item")].find(
      i => i.querySelector(".accordion-header").textContent === productName
    );
    if (!item) return;
    const inputs = [...item.querySelectorAll("input")];
    const values = inputs.map(i => parseFloat(i.value) || Infinity);
    const min = Math.min(...values);
    const rows = item.querySelectorAll(".accordion-body div");
    rows.forEach((r, idx) => {
      r.classList.toggle(
        "highlight",
        parseFloat(inputs[idx].value) === min && min !== Infinity
      );
    });
  }

  function updateTotals() {
    Object.keys(storeTotals).forEach(s => (storeTotals[s] = 0));
    const current = JSON.parse(localStorage.getItem("storePrices_v2") || "{}");
    for (let prod in current) {
      for (let store in current[prod]) {
        storeTotals[store] += current[prod][store];
      }
    }

    totals.innerHTML = "<h3>🧮 Итого по магазинам:</h3>";
    let bestStore = null;
    let bestPrice = Infinity;

    for (let s in storeTotals) {
      const price = storeTotals[s];
      if (price > 0) {
        const div = document.createElement("div");
        div.textContent = `${s}: ${price.toFixed(2)} ₽`;
        totals.appendChild(div);
        if (price < bestPrice) {
          bestPrice = price;
          bestStore = s;
        }
      }
    }

    if (bestStore) {
      const result = document.createElement("p");
      result.style.marginTop = "10px";
      result.style.fontWeight = "bold";
      result.textContent = `🏆 Самый выгодный магазин: ${bestStore} (${bestPrice.toFixed(2)} ₽)`;
      totals.appendChild(result);
    }
  }

  updateTotals(); // показать итоги при загрузке
}

document.getElementById("updatePricesBtn").addEventListener("click", generatePrices);

/* === ИНИЦИАЛИЗАЦИЯ === */
function init() {
  renderProducts();
  renderRecipes();
  renderMenu();
  renderShopping();
  // если вкладка цен активна — тоже перерисуем
  if (document.querySelector('[data-tab="prices"]').classList.contains("active")) {
    generatePrices();
  }
}
init();

/* === ТЁМНАЯ ТЕМА === */
const themeToggle = document.getElementById("themeToggle");
const body = document.body;

// загружаем сохранённую тему
if (localStorage.getItem("theme") === "dark") {
  body.classList.add("dark");
  themeToggle.textContent = "☀️ Светлая тема";
}

// переключение
themeToggle.addEventListener("click", () => {
  body.classList.toggle("dark");
  const isDark = body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️ Светлая тема" : "🌙 Тёмная тема";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

/* === АВТОМАТИЧЕСКАЯ ТЕМА === */
(function autoTheme() {
  const now = new Date();
  const hour = now.getHours();
  // Если между 20:00 и 7:00 — включаем тёмную
  if (hour >= 20 || hour < 7) {
    if (!body.classList.contains("dark")) {
      body.classList.add("dark");
      themeToggle.textContent = "☀️ Светлая тема";
      localStorage.setItem("theme", "dark");
    }
  }
})();

/* === ЭКСПОРТ / ИМПОРТ === */
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");

// экспорт JSON
exportBtn.addEventListener("click", () => {
  const allData = {
    data,
    prices: JSON.parse(localStorage.getItem("storePrices_v2") || "{}"),
    theme: localStorage.getItem("theme") || "light"
  };
  const blob = new Blob([JSON.stringify(allData, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "menu_backup.json";
  a.click();
  URL.revokeObjectURL(url);
  showNotification("💾 Данные сохранены в menu_backup.json");
});

// импорт JSON
importBtn.addEventListener("click", () => importFile.click());
importFile.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (imported.data) data = imported.data;
      if (imported.prices)
        localStorage.setItem("storePrices_v2", JSON.stringify(imported.prices));
      if (imported.theme)
        localStorage.setItem("theme", imported.theme);

      saveData();
      init();
      showNotification("✅ Данные успешно импортированы!");
    } catch (err) {
      alert("Ошибка: неверный формат файла.");
    }
  };
  reader.readAsText(file);
});

/* === PWA РЕГИСТРАЦИЯ === */
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("service-worker.js")
    .then(() => console.log("✅ Service Worker зарегистрирован"))
    .catch(err => console.error("Ошибка SW:", err));
}

