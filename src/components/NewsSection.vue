<template>
  <section class="news-section" id="newsSection" aria-labelledby="news-heading">
    <h2 id="news-heading" class="section-title">
      <i class="bi bi-newspaper" aria-hidden="true"></i> Últimas Noticias
    </h2>

    <!-- Loading State -->
    <div v-if="loading" class="news-grid">
      <div v-for="i in 3" :key="`skeleton-${i}`" class="news-card-skeleton">
        <div class="skeleton-img"></div>
        <div class="skeleton-content">
          <div class="skeleton-title"></div>
          <div class="skeleton-text"></div>
          <div class="skeleton-date"></div>
        </div>
      </div>
    </div>

    <!-- News Grid -->
    <div v-else-if="noticias.length > 0" class="news-grid">
      <NewsCard
        v-for="noticia in noticias"
        :key="noticia.id"
        :noticia="noticia"
      />
    </div>

    <!-- Empty State -->
    <div v-else class="news-empty">
      <i class="bi bi-newspaper"></i>
      <p>No hay noticias disponibles en este momento</p>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import NewsCard from "./NewsCard.vue";
import { useNoticiasAPI } from "../composables/useApi";

const noticiasAPI = useNoticiasAPI();

const noticias = ref([]);
const loading = ref(true);

const loadNoticias = async () => {
  loading.value = true;
  try {
    let data = await noticiasAPI.getAll();

    // Datos de prueba si la API no devuelve nada
    if (!data || data.length === 0) {
      data = [
        {
          id: 1,
          titulo: "Nuevo DLC de Elden Ring anunciado",
          resumen:
            "FromSoftware revela Shadow of the Erdtree, la expansión más esperada del año con nuevas áreas y jefes.",
          imagenUrl:
            "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&q=80",
          fechaPublicacion: "2024-01-28T10:00:00",
        },
        {
          id: 2,
          titulo: "Game Awards 2024: Los nominados",
          resumen:
            "Se revelan los nominados a Juego del Año. Baldur's Gate 3 lidera con 8 nominaciones.",
          imagenUrl:
            "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80",
          fechaPublicacion: "2024-01-27T15:30:00",
        },
        {
          id: 3,
          titulo: "PlayStation Plus: Juegos de Febrero",
          resumen:
            "Sony revela la lineup de febrero con títulos AAA sorpresa para suscriptores.",
          imagenUrl:
            "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600&q=80",
          fechaPublicacion: "2024-01-26T09:00:00",
        },
      ];
      console.warn("Usando datos de prueba para noticias");
    }

    noticias.value = data.slice(0, 6); // Mostrar máximo 6 noticias
  } catch (error) {
    console.error("Error loading noticias:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadNoticias();
});
</script>

<style scoped>
.news-section {
  margin-bottom: 50px;
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.section-title {
  font-weight: 700;
  color: var(--text-primary);
  font-size: 1.8rem;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 3px solid var(--color-primary);
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-title i {
  color: var(--color-primary);
  font-size: 1.5rem;
}

.news-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

/* Skeleton Loading */
.news-card-skeleton {
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.news-card-skeleton .skeleton-img {
  height: 180px;
  background: linear-gradient(
    90deg,
    var(--bg-input),
    rgba(102, 126, 234, 0.2),
    var(--bg-input)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

.news-card-skeleton .skeleton-content {
  padding: 16px;
}

.news-card-skeleton .skeleton-title {
  height: 24px;
  background: linear-gradient(
    90deg,
    var(--bg-input),
    rgba(102, 126, 234, 0.2),
    var(--bg-input)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
  margin-bottom: 12px;
}

.news-card-skeleton .skeleton-text {
  height: 40px;
  background: linear-gradient(
    90deg,
    var(--bg-input),
    rgba(102, 126, 234, 0.2),
    var(--bg-input)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
  margin-bottom: 12px;
}

.news-card-skeleton .skeleton-date {
  height: 16px;
  width: 100px;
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

/* Empty State */
.news-empty {
  text-align: center;
  padding: 60px 20px;
  background: var(--bg-card);
  border-radius: 12px;
  border: 1px solid var(--border-color);
}

.news-empty i {
  font-size: 4rem;
  color: var(--text-secondary);
  margin-bottom: 16px;
  display: block;
}

.news-empty p {
  color: var(--text-secondary);
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .news-grid {
    grid-template-columns: 1fr;
  }
}
</style>
