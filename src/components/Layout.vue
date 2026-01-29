<template>
  <div id="app-layout">
    <!-- Contenedor de partículas de fondo -->
    <div id="tsparticles" class="particles-container"></div>

    <!-- Header con Bootstrap Navbar -->
    <header>
      <nav class="navbar navbar-expand-lg navbar-dark">
        <div class="container">
          <RouterLink to="/" class="navbar-brand">
            <div class="brand-wrapper">
              <img
                v-if="siteLogo && !imageError"
                :src="siteLogo.urlImagen"
                :alt="siteLogo.nombre"
                class="site-logo-img"
                @error="handleLogoError"
              />
              <!-- Si hay info de encabezado (Titulo/Subtitulo de BD) -->
              <div v-if="encabezadoInfo" class="brand-info">
                <span class="brand-title">{{ encabezadoInfo.titulo }}</span>
                <span v-if="encabezadoInfo.subtitulo" class="brand-subtitle">{{
                  encabezadoInfo.subtitulo
                }}</span>
              </div>
              <!-- Fallback: Solo nombre del logo o texto por defecto -->
              <span
                v-else-if="(!siteLogo || imageError) && !encabezadoInfo"
                class="brand-text"
              >
                <i class="bi bi-star-fill"></i>
                {{ siteLogo ? siteLogo.nombre : "GAMEREVIEWER" }}
              </span>
            </div>
          </RouterLink>

          <button
            class="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
          >
            <span class="navbar-toggler-icon"></span>
          </button>

          <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav ms-auto">
              <li class="nav-item">
                <RouterLink to="/" class="nav-link" active-class="active">
                  <i class="bi bi-house"></i> Inicio
                </RouterLink>
              </li>

              <!-- Si es Admin -->
              <li v-if="isAdmin" class="nav-item">
                <RouterLink to="/admin" class="nav-link" active-class="active">
                  <i class="bi bi-speedometer2"></i> Panel Admin
                </RouterLink>
              </li>

              <!-- Si NO está logueado -->
              <template v-if="!isLoggedIn">
                <li class="nav-item">
                  <RouterLink
                    to="/login"
                    class="nav-link"
                    active-class="active"
                  >
                    <i class="bi bi-box-arrow-in-right"></i> Iniciar Sesión
                  </RouterLink>
                </li>
                <li class="nav-item">
                  <RouterLink
                    to="/register"
                    class="nav-link"
                    active-class="active"
                  >
                    <i class="bi bi-person-plus"></i> Registrarse
                  </RouterLink>
                </li>
              </template>

              <!-- Si ESTÁ logueado -->
              <template v-else>
                <li class="nav-item">
                  <a href="#" @click.prevent="logout" class="nav-link">
                    <i class="bi bi-box-arrow-right"></i> Salir
                  </a>
                </li>
              </template>
            </ul>
          </div>
        </div>
      </nav>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-dark text-light py-4 mt-5">
      <div class="container text-center">
        <!-- Redes Sociales Dinámicas -->
        <div v-if="redesSociales.length > 0" class="social-icons mb-3">
          <a
            v-for="red in redesSociales"
            :key="red.id"
            :href="red.url"
            target="_blank"
            rel="noopener noreferrer"
            class="social-icon"
            :title="red.nombre"
          >
            <!-- Si el icono es una URL de imagen -->
            <img
              v-if="red.iconoUrl.includes('/')"
              :src="red.iconoUrl"
              :alt="red.nombre"
              class="social-img"
            />
            <!-- Si el icono es una clase CSS (ej. Bootstrap Icons) -->
            <i v-else :class="red.iconoUrl"></i>
          </a>
        </div>

        <p class="mb-0">
          © 2025 GAMEREVIEWER - Plataforma de Reseñas de Videojuegos. Todos los
          derechos reservados.
        </p>

        <!-- Marcas Asociadas (Integrado en Footer) -->
        <BrandsSection />
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router"; // Importar Router
import { useTheme } from "../composables/useTheme";
import { useColorblindMode } from "../composables/useColorblindMode";
import {
  useRedesAPI,
  useLogosAPI,
  useEncabezadoAPI,
  useAuthAPI, // Importar Auth API para logout si existe, o manual
} from "../composables/useApi"; // Importar API
import BrandsSection from "./BrandsSection.vue"; // Importar Marcas

const router = useRouter();
const route = useRoute();
const { theme, initTheme, setTheme } = useTheme();
const {
  isColorblindMode,
  toggleColorblindMode: toggle,
  initColorblindMode,
} = useColorblindMode();

const redesAPI = useRedesAPI();
const logosAPI = useLogosAPI();
const encabezadoAPI = useEncabezadoAPI();

const redesSociales = ref([]);
const siteLogo = ref(null);
const encabezadoInfo = ref(null);

// Estado de Autenticación
const isLoggedIn = ref(false);
const isAdmin = ref(false);

const checkAuth = () => {
  const token = localStorage.getItem("token");
  const adminToken = localStorage.getItem("adminToken");
  isLoggedIn.value = !!token;
  isAdmin.value = !!adminToken;
};

// Observar cambios de ruta para actualizar estado de auth
watch(
  () => route.path,
  () => {
    checkAuth();
  },
);

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("adminToken");
  localStorage.removeItem("user");
  localStorage.removeItem("rememberMe");
  checkAuth();
  router.push("/login");
};

// ... existing code ...

onMounted(async () => {
  initTheme();
  initColorblindMode();

  // Cargar redes sociales
  try {
    const data = await redesAPI.getAll();
    if (data) redesSociales.value = data;
  } catch (error) {
    console.error("Error cargando redes sociales:", error);
  }

  // Cargar Encabezado (Título y Subtítulo)
  try {
    const data = await encabezadoAPI.getActivo();
    if (data) encabezadoInfo.value = data;
  } catch (error) {
    console.error("Error cargando encabezado:", error);
  }

  // Cargar Logo
  try {
    const data = await logosAPI.getAll();
    if (data && data.length > 0) {
      siteLogo.value = data.find((l) => l.activo) || data[0];
    }
  } catch (error) {
    console.error("Error cargando logo:", error);
  }
});

const imageError = ref(false);

const handleLogoError = () => {
  console.warn("Error cargando imagen del logo. Usando fallback de texto.");
  imageError.value = true;
};

const toggleTheme = () => {
  const newTheme = theme.value === "dark" ? "light" : "dark";
  setTheme(newTheme);
};

const toggleColorblindMode = () => {
  toggle();
};
</script>

<style scoped>
/* Estilos Logo */
.site-logo-img {
  max-height: 65px; /* Aumentado de 40px para mejor visibilidad */
  width: auto;
  object-fit: contain;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.brand-wrapper {
  display: flex;
  align-items: center;
  gap: 15px;
}

.brand-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  line-height: 1.2;
}

.brand-title {
  font-weight: 800;
  font-size: 1.4rem;
  letter-spacing: 0.5px;
  color: white;
  text-transform: uppercase;
}

.brand-subtitle {
  font-size: 0.85rem;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 0.5px;
}

.brand-text {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Estilos existentes... */
.navbar {
  background: var(--bg-header) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 15px 0;
}
/* ... resto de estilos del navbar ... */

/* Estilos Footer y Redes Sociales */
footer {
  margin-top: auto;
  border-top: none;
  background: var(--bg-header) !important;
  padding: 30px 0 !important;
  color: white;
}

footer p {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  margin: 0;
}

.social-icons {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.social-icon {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.5rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.social-icon:hover {
  color: white;
  background: var(--color-primary);
  transform: translateY(-3px);
}

.social-img {
  width: 24px;
  height: 24px;
  object-fit: contain;
  filter: brightness(0) invert(1); /* Hacer blanco logo si es imagen negra */
}

.navbar-brand {
  font-weight: 800;
  font-size: 1.6rem;
  letter-spacing: 1px;
  color: white !important;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: transform 0.3s ease;
}

.navbar-brand:hover {
  transform: scale(1.05);
}

.navbar-brand i {
  font-size: 1.8rem;
}

.nav-link {
  color: rgba(255, 255, 255, 0.9) !important;
  font-weight: 600;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  margin: 0 8px;
  padding: 8px 12px !important;
  border-radius: 6px;
}

.nav-link:hover,
.nav-link.active {
  color: white !important;
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.nav-link.active {
  border-bottom: 3px solid white;
}

.navbar-toggler {
  border-color: rgba(255, 255, 255, 0.5);
}

.navbar-toggler-icon {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%28255, 255, 255, 0.9%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e") !important;
}

.btn-outline-secondary {
  color: white !important;
  border-color: rgba(255, 255, 255, 0.5) !important;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-outline-secondary:hover {
  background-color: rgba(255, 255, 255, 0.2) !important;
  border-color: white !important;
  color: white !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.main-content {
  min-height: calc(100vh - 280px);
  padding: 40px 0;
  background: linear-gradient(
    135deg,
    var(--bg-primary) 0%,
    rgba(102, 126, 234, 0.03) 100%
  );
}

.particles-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
}

footer {
  margin-top: auto;
  border-top: none;
  background: var(--bg-header) !important; /* Mismo color que el header */
  padding: 30px 0 !important;
  color: white;
}

footer p {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  margin: 0;
}

footer p strong {
  color: white;
}

/* Responsive */
@media (max-width: 768px) {
  .navbar-brand {
    font-size: 1.3rem;
  }

  .nav-link {
    margin: 8px 0;
    padding: 10px 12px !important;
  }

  .main-content {
    padding: 20px 0;
  }
}
</style>
