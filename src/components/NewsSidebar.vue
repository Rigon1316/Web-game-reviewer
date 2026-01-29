<template>
  <div class="news-sidebar-container">
    <h3 class="sidebar-title"><i class="bi bi-megaphone-fill"></i> Noticias</h3>

    <!-- Loading State -->
    <div v-if="loading" class="sidebar-loading">
      <div
        v-for="i in 3"
        :key="`skeleton-${i}`"
        class="news-item-skeleton"
      ></div>
    </div>

    <!-- News List -->
    <div v-else-if="noticias.length > 0" class="news-list">
      <article
        v-for="noticia in noticias"
        :key="noticia.id"
        class="news-item"
        @click="viewNoticia(noticia)"
      >
        <div
          class="news-item-image"
          :style="{
            backgroundImage: `url(${noticia.imagenUrl || defaultImage})`,
          }"
        >
          <div class="news-item-overlay">
            <h4 class="news-item-title">{{ noticia.titulo }}</h4>
            <p v-if="noticia.resumen" class="news-item-summary">
              {{ truncate(noticia.resumen, 60) }}
            </p>
          </div>
        </div>
      </article>
    </div>

    <!-- Empty State -->
    <div v-else class="sidebar-empty">
      <i class="bi bi-newspaper"></i>
      <p>Sin noticias</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useNoticiasAPI } from "../composables/useApi";

const noticiasAPI = useNoticiasAPI();

const noticias = ref([]);
const loading = ref(true);
const defaultImage =
  "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&q=80";

const loadNoticias = async () => {
  loading.value = true;
  try {
    let data = await noticiasAPI.getAll();

    // Datos de prueba si la API no devuelve nada
    if (!data || data.length === 0) {
      data = [
        {
          id: 1,
          titulo: "¡GANA DINERO!",
          resumen: "Con tu contenido de videos cortos",
          imagenUrl:
            "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400&q=80",
        },
        {
          id: 2,
          titulo: "Ofertas de Verano",
          resumen: "Hasta 80% de descuento en juegos seleccionados",
          imagenUrl:
            "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=400&q=80",
        },
        {
          id: 3,
          titulo: "Nuevo DLC Disponible",
          resumen: "Expansión masiva con más de 40 horas de contenido",
          imagenUrl:
            "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&q=80",
        },
      ];
    }

    noticias.value = data.slice(0, 5); // Máximo 5 noticias en sidebar
  } catch (error) {
    console.error("Error loading noticias:", error);
  } finally {
    loading.value = false;
  }
};

const truncate = (text, length) => {
  if (!text) return "";
  return text.length > length ? text.substring(0, length) + "..." : text;
};

const viewNoticia = (noticia) => {
  console.log("Ver noticia:", noticia.id);
};

onMounted(() => {
  loadNoticias();
});
</script>

<style scoped>
.news-sidebar-container {
  background: #c0bebeff; /* Color gris solicitado */
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e0e0e0;
}

.sidebar-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--color-primary);
}

.sidebar-title i {
  color: var(--color-primary);
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.news-item {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #000;
  height: 220px; /* Altura aumentada para mayor visibilidad vertical */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.news-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.news-item-image {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
  transition: transform 0.5s ease;
}

.news-item:hover .news-item-image {
  transform: scale(1.05);
}

.news-item-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.9) 0%,
    rgba(0, 0, 0, 0.6) 50%,
    transparent 100%
  );
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 15px;
}

.news-item-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
  line-height: 1.2;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-item-summary {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

/* Skeleton Loading */
.sidebar-loading {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.news-item-skeleton {
  height: 140px;
  background: linear-gradient(90deg, #ddd, #eee, #ddd);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 10px;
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
.sidebar-empty {
  text-align: center;
  padding: 30px 10px;
}

.sidebar-empty i {
  font-size: 2.5rem;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 10px;
}

.sidebar-empty p {
  color: var(--text-secondary);
  font-size: 0.9rem;
}
</style>
