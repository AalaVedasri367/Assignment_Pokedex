const apiUrl = "https://pokeapi.co/api/v2";
const listEl = document.getElementById("list");
const statusEl = document.getElementById("status");
const searchInput = document.getElementById("search");
const typeFilter = document.getElementById("typeFilter");
const favoritesToggle = document.getElementById("favoritesToggle");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageInfo = document.getElementById("pageInfo");
const loader = document.getElementById("loader");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");

let allPokemon = [];
let filteredPokemon = [];
let pokemonDetailsCache = {};
let currentPage = 1;
const perPage = 20;
let showFavoritesOnly = false;

// Loader
function showLoader() { loader.classList.remove("hidden"); }
function hideLoader() { loader.classList.add("hidden"); }

// Fetch all Pokémon
async function fetchPokemon() {
  showLoader();
  try {
    const res = await fetch(`${apiUrl}/pokemon?limit=2000`);
    const data = await res.json();

    allPokemon = data.results.map((p, idx) => ({
      name: p.name,
      url: p.url,
      id: idx + 1,
    }));

    filteredPokemon = [...allPokemon];

    await preloadPokemonDetails();
    populateTypeFilter();
    renderPage();
  } catch (err) {
    statusEl.textContent = "Failed to fetch Pokémon.";
  } finally {
    hideLoader();
  }
}

// Preload details once (fixes type filter)
async function preloadPokemonDetails() {
  const batchSize = 50;

  for (let i = 0; i < allPokemon.length; i += batchSize) {
    const batch = allPokemon.slice(i, i + batchSize);

    await Promise.all(
      batch.map(async p => {
        const res = await fetch(p.url);
        const data = await res.json();
        pokemonDetailsCache[p.id] = data;
      })
    );
  }
}

// Populate type dropdown
function populateTypeFilter() {
  const types = new Set();

  Object.values(pokemonDetailsCache).forEach(p => {
    p.types.forEach(t => types.add(t.type.name));
  });

  types.forEach(type => {
    const option = document.createElement("option");
    option.value = type;
    option.textContent = type;
    typeFilter.appendChild(option);
  });
}

// Render page
function renderPage() {
  listEl.innerHTML = "";
  const start = (currentPage - 1) * perPage;
  const end = start + perPage;
  const pageItems = filteredPokemon.slice(start, end);

  if (!pageItems.length) {
    statusEl.textContent = "No Pokémon found.";
    return;
  } else {
    statusEl.textContent = "";
  }

  pageItems.forEach(poke => {
    const details = pokemonDetailsCache[poke.id];

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <button class="fav" data-id="${poke.id}">★</button>
      <img src="${details.sprites.front_default}" alt="${poke.name}" />
      <div class="poke-name">${poke.name}</div>
      <div class="type-badges">
        ${details.types.map(t => `<span class="badge">${t.type.name}</span>`).join("")}
      </div>
    `;

    if (isFavorite(poke.id)) {
      card.querySelector(".fav").style.color = "gold";
    }

    card.querySelector(".fav").addEventListener("click", e => {
      toggleFavorite(poke.id);
      e.target.style.color = isFavorite(poke.id) ? "gold" : "#000";
      e.stopPropagation();
    });

    card.addEventListener("click", () => {
      showPokemonModal(details);
    });

    listEl.appendChild(card);
  });

  pageInfo.textContent = `Page ${currentPage} of ${Math.ceil(filteredPokemon.length / perPage)}`;
}

// Filters
function applyFilters() {
  const searchText = searchInput.value.toLowerCase();
  const selectedType = typeFilter.value;

  filteredPokemon = allPokemon.filter(p => {
    const details = pokemonDetailsCache[p.id];
    const matchesSearch = p.name.includes(searchText);
    const matchesType = selectedType
      ? details.types.some(t => t.type.name === selectedType)
      : true;

    const matchesFav = showFavoritesOnly ? isFavorite(p.id) : true;

    return matchesSearch && matchesType && matchesFav;
  });

  currentPage = 1;
  renderPage();
}

// Events
searchInput.addEventListener("input", applyFilters);
typeFilter.addEventListener("change", applyFilters);

favoritesToggle.addEventListener("click", () => {
  showFavoritesOnly = !showFavoritesOnly;
  favoritesToggle.textContent = showFavoritesOnly ? "Show All" : "Show Favorites";
  applyFilters();
});

prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderPage();
  }
});

nextBtn.addEventListener("click", () => {
  if (currentPage < Math.ceil(filteredPokemon.length / perPage)) {
    currentPage++;
    renderPage();
  }
});

// Favorites
function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}

function isFavorite(id) {
  return getFavorites().includes(id);
}

function toggleFavorite(id) {
  let favs = getFavorites();
  favs = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];
  localStorage.setItem("favorites", JSON.stringify(favs));
}

// Modal
function showPokemonModal(details) {
  modalBody.innerHTML = `
    <h2 style="text-transform:capitalize">${details.name}</h2>
    <img src="${details.sprites.front_default}" alt="${details.name}" />
    <p><strong>Height:</strong> ${details.height}</p>
    <p><strong>Weight:</strong> ${details.weight}</p>
    <p><strong>Types:</strong> ${details.types.map(t => t.type.name).join(", ")}</p>
    <p><strong>Abilities:</strong> ${details.abilities.map(a => a.ability.name).join(", ")}</p>
  `;
  modal.classList.remove("hidden");
}

closeModal.addEventListener("click", () => {
  modal.classList.add("hidden");
});

// Start
fetchPokemon();
