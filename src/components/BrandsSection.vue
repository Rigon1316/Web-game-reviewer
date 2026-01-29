<template>
  <div class="brands-section" v-if="marcas.length > 0">
    <div class="container">
      <h3 class="brands-title">Marcas Asociadas</h3>

      <div class="brands-grid">
        <a
          v-for="marca in marcas"
          :key="marca.id"
          :href="marca.url"
          target="_blank"
          class="brand-item"
          :title="marca.nombre"
        >
          <img :src="marca.logoUrl" :alt="marca.nombre" class="brand-logo" />
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useMarcasAPI } from "../composables/useApi";

const marcasAPI = useMarcasAPI();
const marcas = ref([]);

onMounted(async () => {
  try {
    const data = await marcasAPI.getAll();
    if (data && data.length > 0) {
      marcas.value = data;
    } else {
      // Datos mock si no hay respuesta de la API
      marcas.value = getMockBrands();
    }
  } catch (error) {
    console.error("Error cargando marcas:", error);
    marcas.value = getMockBrands();
  }
});

const getMockBrands = () => [
  {
    id: 1,
    nombre: "PlayStation",
    logoUrl:
      "https://upload.wikimedia.org/wikipedia/commons/4/4e/Playstation_logo_colour.svg",
    url: "#",
  },
  {
    id: 2,
    nombre: "Xbox",
    logoUrl:
      "https://upload.wikimedia.org/wikipedia/commons/f/f9/Xbox_one_logo.svg",
    url: "#",
  },
  {
    id: 3,
    nombre: "Nintendo",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/0/0d/Nintendo.svg",
    url: "#",
  },
  {
    id: 4,
    nombre: "Steam",
    logoUrl:
      "https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg",
    url: "#",
  },
  {
    id: 5,
    nombre: "Epic Games",
    logoUrl:
      "https://upload.wikimedia.org/wikipedia/commons/3/31/Epic_Games_logo.svg",
    url: "#",
  },
];
</script>

<style scoped>
.brands-section {
  padding: 15px 0;
  background-color: transparent !important; /* Transparente para integrarse al footer */
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 15px;
  width: 100%;
}

.brands-title {
  text-align: center;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5); /* Gris suave */
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 20px;
  font-weight: 600;
}

.brands-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 25px; /* Espacio reducido */
}

.brand-item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px; /* Tamaño mucho más pequeño */
  height: 30px;
  transition: all 0.3s ease;
  filter: brightness(0) invert(1) opacity(0.4); /* Muy sutil por defecto */
}

.brand-item:hover {
  filter: brightness(0) invert(1) opacity(1); /* Blanco brillante al hover */
  transform: scale(1.1);
}

.brand-logo {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

@media (max-width: 768px) {
  .brands-grid {
    gap: 15px;
  }
}
</style>
