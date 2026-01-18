// Configuration
const SUPERHERO_TOKEN = "0b6a62e3df290cffb23a4371f7b67766";
const SUPERHERO_BASE_URL = `https://superheroapi.com/api.php/${SUPERHERO_TOKEN}`;

// DOM Elements
const searchForm = document.getElementById("searchForm");
const heroInput = document.getElementById("heroInput");
const statusMsg = document.getElementById("statusMsg");
const heroResult = document.getElementById("heroResult");
const favouritesBox = document.getElementById("favourites");

// Helpers
function setStatus(message) {
  statusMsg.textContent = message;
}

function getFavourites() {
  return JSON.parse(localStorage.getItem("favs")) || [];
}

function saveFavourites(favs) {
  localStorage.setItem("favs", JSON.stringify(favs));
}

function addToFavourites(hero) {
  const favs = getFavourites();

  // avoid duplicates by hero id
  const alreadySaved = favs.some((f) => f.id === hero.id);
  if (alreadySaved) {
    setStatus("This hero is already in your favourites.");
    return;
  }

  favs.push({
    id: hero.id,
    name: hero.name,
    imageUrl: hero.image.url,
  });

  saveFavourites(favs);
  setStatus(`Saved "${hero.name}" to favourites.`);
  renderFavourites();
}

function removeFavourite(heroId) {
  let favs = getFavourites();
  favs = favs.filter((f) => f.id !== heroId);
  saveFavourites(favs);
  renderFavourites();
}

function renderFavourites() {
  const favs = getFavourites();

  if (favs.length === 0) {
    favouritesBox.innerHTML = "<p>No favourites yet.</p>";
    return;
  }

  favouritesBox.innerHTML = favs
    .map(
      (f) => `
        <div class="fav-item">
          <img src="${f.imageUrl}" alt="${f.name}" width="50" />
          <span>${f.name}</span>
          <button type="button" class="removeFavBtn" data-id="${f.id}">Remove</button>
        </div>
      `
    )
    .join("");

  // attach remove events
  document.querySelectorAll(".removeFavBtn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      removeFavourite(id);
    });
  });
}

function renderHero(hero) {
  const fullName = hero.biography?.["full-name"] || "Unknown";
  const publisher = hero.biography?.publisher || "Unknown";
  const placeOfBirth = hero.biography?.["place-of-birth"] || "Unknown";

  heroResult.innerHTML = `
    <div class="hero-card">
      <img src="${hero.image.url}" alt="${hero.name}" />
      <div>
        <h3>${hero.name}</h3>
        <p><strong>Full name:</strong> ${fullName}</p>
        <p><strong>Publisher:</strong> ${publisher}</p>
        <p><strong>Place of birth:</strong> ${placeOfBirth}</p>

        <h4>Powerstats</h4>
        <ul>
          <li>Intelligence: ${hero.powerstats.intelligence}</li>
          <li>Strength: ${hero.powerstats.strength}</li>
          <li>Speed: ${hero.powerstats.speed}</li>
          <li>Durability: ${hero.powerstats.durability}</li>
          <li>Power: ${hero.powerstats.power}</li>
          <li>Combat: ${hero.powerstats.combat}</li>
        </ul>

        <button id="saveFavBtn" type="button">Save to favourites</button>
      </div>
    </div>
  `;

  const saveFavBtn = document.getElementById("saveFavBtn");
  saveFavBtn.addEventListener("click", () => addToFavourites(hero));
}

// API Calls
async function searchHeroByName(name) {
  const url = `${SUPERHERO_BASE_URL}/search/${encodeURIComponent(name)}`;
  const response = await fetch(url);
  const data = await response.json();
  if (data.response === "error") return null;

// simple choice: first match
  return data.results[0];
}

// Events
searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const heroName = heroInput.value.trim();
  if (!heroName) {
    setStatus("Please type a superhero name.");
    return;
  }

  setStatus("Loading...");
  heroResult.innerHTML = "<p>Searching...</p>";

  try {
    const hero = await searchHeroByName(heroName);

    if (!hero) {
      setStatus("No hero found. Try another name (example: Batman).");
      heroResult.innerHTML = "<p>No results.</p>";
      return;
    }

    setStatus("");
    renderHero(hero);
  } catch (err) {
    console.error(err);
    setStatus("Something went wrong. Please try again.");
    heroResult.innerHTML = "<p>Error loading data.</p>";
  }
});

// Initial render
renderFavourites();
