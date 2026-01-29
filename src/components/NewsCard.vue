<template>
  <article class="news-card">
    <div
      class="news-image"
      :style="{ backgroundImage: `url(${noticia.imagenUrl || defaultImage})` }"
    >
      <div class="news-overlay"></div>
    </div>
    <div class="news-content">
      <h3 class="news-title">{{ noticia.titulo }}</h3>
      <p class="news-summary">
        {{ noticia.resumen || truncateContent(noticia.contenido) }}
      </p>
      <div class="news-footer">
        <span class="news-date">
          <i class="bi bi-calendar3"></i>
          {{ formatDate(noticia.fechaPublicacion) }}
        </span>
        <button class="news-read-more" @click="viewNoticia">
          Leer más <i class="bi bi-arrow-right"></i>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { defineProps } from "vue";

const props = defineProps({
  noticia: {
    type: Object,
    required: true,
  },
});

const defaultImage =
  "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80";

const formatDate = (dateString) => {
  if (!dateString) return "Fecha no disponible";
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const truncateContent = (content) => {
  if (!content) return "";
  return content.length > 120 ? content.substring(0, 120) + "..." : content;
};

const viewNoticia = () => {
  // Por ahora solo muestra una alerta, se puede implementar navegación a detalle
  console.log("Ver noticia:", props.noticia.id);
};
</script>

<style scoped>
.news-card {
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.news-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 40px rgba(102, 126, 234, 0.2);
  border-color: var(--color-primary);
}

.news-image {
  height: 180px;
  background-size: cover;
  background-position: center;
  position: relative;
}

.news-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 50%,
    rgba(0, 0, 0, 0.6) 100%
  );
}

.news-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.news-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 10px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-summary {
  font-size: 0.95rem;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
  flex-grow: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

.news-date {
  font-size: 0.85rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
}

.news-date i {
  color: var(--color-primary);
}

.news-read-more {
  background: none;
  border: none;
  color: var(--color-primary);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
  padding: 0;
}

.news-read-more:hover {
  color: var(--color-secondary);
  gap: 10px;
}

.news-read-more i {
  transition: transform 0.3s ease;
}

.news-read-more:hover i {
  transform: translateX(3px);
}
</style>
