<template>
  <div class="home-container">
    <!-- Hero Carousel -->
    <HeroCarousel />

    <!-- Search Section -->
    <section class="search-section">
      <h2><i class="bi bi-search"></i> Buscar Juegos</h2>
      <div class="input-group input-group-lg">
        <input
          v-model="searchQuery"
          type="text"
          class="form-control"
          placeholder="Buscar por nombre, género, plataforma..."
          aria-label="Buscar juegos"
          @keyup.enter="performSearch"
        />
        <button @click="performSearch" class="btn btn-primary" type="button">
          <i class="fas fa-search"></i> Buscar
        </button>
      </div>
    </section>

    <!-- Main Layout: Games + News Sidebar -->
    <div class="main-layout">
      <!-- Left: Games Content -->
      <main class="games-content">
        <!-- Recent Games Section -->
        <section class="games-section" aria-labelledby="recent-games-heading">
          <h2 id="recent-games-heading" class="section-title">
            <i class="bi bi-clock-history" aria-hidden="true"></i> Últimas
            Publicaciones
          </h2>

          <!-- Loading State -->
          <div v-if="loadingRecent" class="games-grid">
            <div
              v-for="i in gamesPerPage"
              :key="`skeleton-${i}`"
              class="game-card-skeleton"
            >
              <div class="skeleton-img"></div>
              <div class="skeleton-title"></div>
              <div class="skeleton-text"></div>
            </div>
          </div>

          <!-- Games Grid -->
          <div
            v-else
            class="games-grid"
            id="recentGames"
            role="list"
            aria-label="Lista de juegos recientes"
          >
            <GameCard
              v-for="game in paginatedGames"
              :key="game.id"
              :game="game"
            />
          </div>

          <!-- Pagination Controls -->
          <nav
            v-if="!loadingRecent && totalPages > 1"
            aria-label="Paginación"
            class="pagination-nav"
          >
            <ul class="pagination justify-content-center">
              <li class="page-item" :class="{ disabled: currentPage === 1 }">
                <button
                  @click="previousPage"
                  class="page-link"
                  :disabled="currentPage === 1"
                >
                  Anterior
                </button>
              </li>
              <li
                v-for="page in visiblePages"
                :key="page"
                class="page-item"
                :class="{ active: currentPage === page }"
              >
                <button @click="goToPage(page)" class="page-link">
                  {{ page }}
                </button>
              </li>
              <li
                class="page-item"
                :class="{ disabled: currentPage === totalPages }"
              >
                <button
                  @click="nextPage"
                  class="page-link"
                  :disabled="currentPage === totalPages"
                >
                  Siguiente
                </button>
              </li>
            </ul>
          </nav>
        </section>

        <!-- Top Rated Games Section -->
        <section class="games-section" aria-labelledby="top-rated-heading">
          <h2 id="top-rated-heading" class="section-title">
            <i class="bi bi-star-fill" aria-hidden="true"></i> Mejor Puntuados
          </h2>

          <!-- Loading State -->
          <div v-if="loadingTopRated" class="games-grid">
            <div
              v-for="i in 6"
              :key="`skeleton-top-${i}`"
              class="game-card-skeleton"
            >
              <div class="skeleton-img"></div>
              <div class="skeleton-title"></div>
              <div class="skeleton-text"></div>
            </div>
          </div>

          <!-- Games Grid -->
          <div
            v-else
            class="games-grid"
            id="topRatedGames"
            role="list"
            aria-label="Lista de juegos mejor puntuados"
          >
            <GameCard
              v-for="game in topRatedGames"
              :key="game.id"
              :game="game"
            />
          </div>
        </section>
      </main>

      <aside class="news-sidebar">
        <NewsSidebar />
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import GameCard from "../components/GameCard.vue";
import HeroCarousel from "../components/HeroCarousel.vue";
import NewsSidebar from "../components/NewsSidebar.vue";
import { useGamesAPI } from "../composables/useApi";

const gamesAPI = useGamesAPI();

const searchQuery = ref("");
const currentPage = ref(1);
const gamesPerPage = ref(9);
const allGames = ref([]);
const loadingRecent = ref(false);
const loadingTopRated = ref(false);

const totalPages = computed(() =>
  Math.ceil(allGames.value.length / gamesPerPage.value),
);

const paginatedGames = computed(() => {
  const start = (currentPage.value - 1) * gamesPerPage.value;
  const end = start + gamesPerPage.value;
  return allGames.value.slice(start, end);
});

const visiblePages = computed(() => {
  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages.value, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  return pages;
});

const topRatedGames = computed(() => {
  return [...allGames.value]
    .sort(
      (a, b) => (b.calificacionPromedio || 0) - (a.calificacionPromedio || 0),
    )
    .slice(0, 6);
});

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
};

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

const goToPage = (page) => {
  currentPage.value = page;
};

const performSearch = () => {
  console.log("Buscando:", searchQuery.value);
};

const loadGames = async () => {
  loadingRecent.value = true;
  loadingTopRated.value = true;
  try {
    let games = await gamesAPI.getAll();
    if (!games || games.length === 0) {
      games = generateTestData();
      console.warn("Usando datos de prueba");
    }
    allGames.value = games;
  } catch (error) {
    console.error("Error loading games:", error);
    allGames.value = generateTestData();
  } finally {
    loadingRecent.value = false;
    loadingTopRated.value = false;
  }
};

const generateTestData = () => {
  return [
    {
      id: 1,
      titulo: "Suscripción Netflix 1 Año [Oferta -93%]",
      imagenUrl:
        "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400&q=80",
      generos: "Acción, Ofertas",
      plataforma: "PC",
      calificacionPromedio: 4.8,
    },
    {
      id: 2,
      titulo: "Code Vein II [Oferta -27%]",
      imagenUrl:
        "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&q=80",
      generos: "Oferta, Rol",
      plataforma: "PC, PS5",
      calificacionPromedio: 4.5,
    },
    {
      id: 3,
      titulo: "Sonic Frontiers PC Español",
      imagenUrl:
        "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&q=80",
      generos: "Aventura, Plataformas",
      plataforma: "PC",
      calificacionPromedio: 4.3,
    },
    {
      id: 4,
      titulo: "Elden Ring",
      imagenUrl:
        "https://images.unsplash.com/photo-1493711662062-fa541f7f39e9?w=400&q=80",
      generos: "RPG, Acción",
      plataforma: "PC, PS5, Xbox",
      calificacionPromedio: 4.9,
    },
    {
      id: 5,
      titulo: "Baldur's Gate 3",
      imagenUrl:
        "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&q=80",
      generos: "RPG, Estrategia",
      plataforma: "PC, PS5",
      calificacionPromedio: 4.9,
    },
    {
      id: 6,
      titulo: "Cyberpunk 2077",
      imagenUrl:
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80",
      generos: "RPG, Acción",
      plataforma: "PC, PS5, Xbox",
      calificacionPromedio: 4.2,
    },
  ];
};

onMounted(() => {
  loadGames();
});
</script>

<style scoped>
.home-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.search-section {
  margin-bottom: 30px;
}

.search-section h2 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-section h2 i {
  color: var(--color-primary);
}

/* Main 2-Column Layout */
.main-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 30px;
  margin-top: 30px;
}

/* Games Content (Left) */
.games-content {
  min-width: 0; /* Prevent grid blowout */
}

.games-section {
  margin-bottom: 40px;
}

.section-title {
  font-weight: 700;
  color: #ffffff;
  font-size: 1.4rem;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 3px solid var(--color-primary);
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-title i {
  color: var(--color-primary);
}

/* Games Grid - 3 columns */
.games-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

/* Skeleton Loading */
.game-card-skeleton {
  background: var(--bg-card);
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.game-card-skeleton .skeleton-img {
  height: 160px;
  background: linear-gradient(
    90deg,
    var(--bg-input),
    rgba(102, 126, 234, 0.2),
    var(--bg-input)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

.game-card-skeleton .skeleton-title {
  height: 18px;
  margin: 12px;
  background: linear-gradient(
    90deg,
    var(--bg-input),
    rgba(102, 126, 234, 0.2),
    var(--bg-input)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
}

.game-card-skeleton .skeleton-text {
  height: 14px;
  margin: 0 12px 12px;
  width: 60%;
  background: linear-gradient(
    90deg,
    var(--bg-input),
    rgba(102, 126, 234, 0.2),
    var(--bg-input)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.pagination-nav {
  margin-top: 24px;
}

/* News Sidebar (Right) */
.news-sidebar {
  position: sticky;
  top: 20px;
  align-self: start;
}

/* Responsive */
@media (max-width: 1200px) {
  .games-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 992px) {
  .main-layout {
    grid-template-columns: 1fr;
  }

  .news-sidebar {
    position: static;
  }

  .games-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .games-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .games-grid {
    grid-template-columns: 1fr;
  }
}
</style>
