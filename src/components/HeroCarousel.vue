<template>
  <div class="hero-carousel" v-if="slides.length > 0">
    <!-- Slides Container -->
    <div class="carousel-container">
      <div
        v-for="(slide, index) in slides"
        :key="slide.id"
        class="carousel-slide"
        :class="{ active: currentIndex === index }"
        :style="{ backgroundImage: `url(${slide.imagenUrl})` }"
      >
        <div class="slide-overlay"></div>
        <div class="slide-content">
          <h1 v-if="slide.titulo" class="slide-title">{{ slide.titulo }}</h1>
          <p v-if="slide.subtitulo" class="slide-subtitle">
            {{ slide.subtitulo }}
          </p>
          <a
            v-if="slide.textoBoton && slide.urlBoton"
            :href="slide.urlBoton"
            class="slide-button"
          >
            {{ slide.textoBoton }}
          </a>
        </div>
      </div>
    </div>

    <!-- Navigation Arrows -->
    <button
      class="carousel-arrow arrow-left"
      @click="prevSlide"
      aria-label="Anterior"
    >
      <i class="bi bi-chevron-left"></i>
    </button>
    <button
      class="carousel-arrow arrow-right"
      @click="nextSlide"
      aria-label="Siguiente"
    >
      <i class="bi bi-chevron-right"></i>
    </button>

    <!-- Indicators -->
    <div class="carousel-indicators">
      <button
        v-for="(slide, index) in slides"
        :key="`indicator-${slide.id}`"
        class="indicator"
        :class="{ active: currentIndex === index }"
        @click="goToSlide(index)"
        :aria-label="`Ir al slide ${index + 1}`"
      ></button>
    </div>
  </div>

  <!-- Loading State -->
  <div v-else-if="loading" class="hero-carousel-skeleton">
    <div class="skeleton-content">
      <div class="skeleton-title"></div>
      <div class="skeleton-subtitle"></div>
      <div class="skeleton-button"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useCarruselAPI } from "../composables/useApi";

const carruselAPI = useCarruselAPI();

const slides = ref([]);
const currentIndex = ref(0);
const loading = ref(true);
const autoPlayInterval = ref(null);

const AUTOPLAY_DELAY = 5000; // 5 seconds

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % slides.value.length;
  resetAutoPlay();
};

const prevSlide = () => {
  currentIndex.value =
    currentIndex.value === 0 ? slides.value.length - 1 : currentIndex.value - 1;
  resetAutoPlay();
};

const goToSlide = (index) => {
  currentIndex.value = index;
  resetAutoPlay();
};

const startAutoPlay = () => {
  autoPlayInterval.value = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % slides.value.length;
  }, AUTOPLAY_DELAY);
};

const resetAutoPlay = () => {
  if (autoPlayInterval.value) {
    clearInterval(autoPlayInterval.value);
  }
  startAutoPlay();
};

const staticSlides = [
  {
    id: "static-1",
    imagenUrl:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920&q=80",
    titulo: "Los Mejores Juegos del Año",
    subtitulo: "Descubre las reseñas más destacadas de nuestra comunidad",
    textoBoton: "Ver Juegos",
    urlBoton: "#recentGames",
  },
  {
    id: "static-2",
    imagenUrl:
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1920&q=80",
    titulo: "Únete a la Comunidad",
    subtitulo: "Comparte tus opiniones y descubre nuevos favoritos",
    textoBoton: "Registrarse",
    urlBoton: "/register",
  },
  {
    id: "static-3",
    imagenUrl:
      "https://images.unsplash.com/photo-1493711662062-fa541f7f39e9?w=1920&q=80",
    titulo: "Últimas Noticias",
    subtitulo: "Mantente al día con las novedades del mundo gaming",
    textoBoton: "Ver Noticias",
    urlBoton: "#newsSection",
  },
];

const loadSlides = async () => {
  loading.value = true;
  // Inicializar con slides estáticos
  slides.value = [...staticSlides];

  try {
    const data = await carruselAPI.getAll(); // Cargar desde BD
    if (data && data.length > 0) {
      // Concatenar: Mostrar los estáticos primero, y luego los de la BD
      slides.value = [...staticSlides, ...data];
    } else {
      // Si no hay datos, mantener los estáticos
      slides.value = [...staticSlides];
    }

    // Iniciar autoplay si hay slides (siempre habrá al menos 3)
    startAutoPlay();
  } catch (error) {
    console.error("Error loading carousel slides from DB:", error);
    // En caso de error, ya tenemos los staticSlides cargados
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadSlides();
});

onUnmounted(() => {
  if (autoPlayInterval.value) {
    clearInterval(autoPlayInterval.value);
  }
});
</script>

<style scoped>
.hero-carousel {
  position: relative;
  width: 100%;
  height: 500px;
  overflow: hidden;
  border-radius: 16px;
  margin-bottom: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

.carousel-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.8s ease-in-out,
    visibility 0.8s ease-in-out;
}

.carousel-slide.active {
  opacity: 1;
  visibility: visible;
}

.slide-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.7) 0%,
    rgba(0, 0, 0, 0.3) 50%,
    rgba(102, 126, 234, 0.3) 100%
  );
}

.slide-content {
  position: absolute;
  top: 50%;
  left: 8%;
  transform: translateY(-50%);
  max-width: 600px;
  z-index: 2;
  animation: slideIn 0.8s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-50%) translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(-50%) translateX(0);
  }
}

.slide-title {
  font-size: 3rem;
  font-weight: 800;
  color: #fff;
  margin-bottom: 16px;
  text-shadow: 2px 4px 20px rgba(0, 0, 0, 0.5);
  line-height: 1.2;
}

.slide-subtitle {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 28px;
  text-shadow: 1px 2px 10px rgba(0, 0, 0, 0.5);
  line-height: 1.5;
}

.slide-button {
  display: inline-block;
  padding: 14px 36px;
  background: linear-gradient(
    135deg,
    var(--color-primary, #667eea),
    var(--color-secondary, #764ba2)
  );
  color: #fff;
  text-decoration: none;
  border-radius: 50px;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.3s ease;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.slide-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 35px rgba(102, 126, 234, 0.6);
}

/* Navigation Arrows */
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: #fff;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.carousel-arrow:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-50%) scale(1.1);
}

.arrow-left {
  left: 20px;
}

.arrow-right {
  right: 20px;
}

/* Indicators */
.carousel-indicators {
  position: absolute;
  bottom: 25px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  z-index: 10;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator:hover {
  background: rgba(255, 255, 255, 0.7);
}

.indicator.active {
  background: var(--color-primary, #667eea);
  transform: scale(1.3);
  box-shadow: 0 0 15px var(--color-primary, #667eea);
}

/* Skeleton Loading */
.hero-carousel-skeleton {
  width: 100%;
  height: 500px;
  background: linear-gradient(
    135deg,
    var(--bg-card, #1a1a2e) 0%,
    rgba(102, 126, 234, 0.1) 100%
  );
  border-radius: 16px;
  margin-bottom: 40px;
  display: flex;
  align-items: center;
  padding-left: 8%;
}

.skeleton-content {
  max-width: 400px;
}

.skeleton-title {
  height: 48px;
  background: linear-gradient(
    90deg,
    var(--bg-input, #2a2a4e),
    rgba(102, 126, 234, 0.3),
    var(--bg-input, #2a2a4e)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 8px;
  margin-bottom: 16px;
}

.skeleton-subtitle {
  height: 24px;
  width: 80%;
  background: linear-gradient(
    90deg,
    var(--bg-input, #2a2a4e),
    rgba(102, 126, 234, 0.3),
    var(--bg-input, #2a2a4e)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
  margin-bottom: 28px;
}

.skeleton-button {
  height: 48px;
  width: 150px;
  background: linear-gradient(
    90deg,
    var(--bg-input, #2a2a4e),
    rgba(102, 126, 234, 0.3),
    var(--bg-input, #2a2a4e)
  );
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 50px;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .hero-carousel {
    height: 400px;
  }

  .slide-content {
    left: 5%;
    right: 5%;
    max-width: none;
  }

  .slide-title {
    font-size: 2rem;
  }

  .slide-subtitle {
    font-size: 1rem;
  }

  .carousel-arrow {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
  }

  .arrow-left {
    left: 10px;
  }
  .arrow-right {
    right: 10px;
  }
}

@media (max-width: 480px) {
  .hero-carousel {
    height: 350px;
    border-radius: 12px;
  }

  .slide-title {
    font-size: 1.5rem;
  }

  .slide-button {
    padding: 12px 24px;
    font-size: 0.9rem;
  }
}
</style>
