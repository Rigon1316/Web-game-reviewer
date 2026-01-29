<template>
  <div class="accessibility-widget">
    <!-- Toggle Button -->
    <button
      class="accessibility-toggle"
      @click="isOpen = !isOpen"
      aria-label="Abrir menú de accesibilidad"
      :aria-expanded="isOpen"
      title="Menú de Accesibilidad"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
        <path
          d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9H15V22H13V16H11V22H9V9H3V7H21V9Z"
        />
      </svg>
    </button>

    <!-- Menu Panel -->
    <Transition name="slide">
      <div v-if="isOpen" class="accessibility-menu">
        <div class="menu-header">
          <button @click="isOpen = false" class="close-btn">CERRAR</button>
        </div>

        <div class="menu-grid">
          <!-- Font Size -->
          <button @click="decreaseFontSize" class="menu-btn">
            <span class="btn-icon">A-</span>
          </button>
          <button @click="increaseFontSize" class="menu-btn">
            <span class="btn-icon">A+</span>
          </button>

          <!-- Contrast -->
          <button
            @click="toggleContrast"
            class="menu-btn"
            :class="{ active: modes.contrast }"
          >
            <i class="bi bi-circle-half"></i>
            <span>CONTRASTE</span>
          </button>

          <!-- Highlight Links -->
          <button
            @click="toggleHighlightLinks"
            class="menu-btn"
            :class="{ active: modes.highlightLinks }"
          >
            <i class="bi bi-brightness-high"></i>
            <span>ILUMINAR ENLACES</span>
          </button>

          <!-- Reset -->
          <button @click="resetAll" class="menu-btn">
            <i class="bi bi-arrow-counterclockwise"></i>
            <span>RESTABLECER</span>
          </button>

          <!-- Grayscale -->
          <button
            @click="toggleGrayscale"
            class="menu-btn"
            :class="{ active: modes.grayscale }"
          >
            <i class="bi bi-droplet-half"></i>
            <span>IMAGES GREYSCALE</span>
          </button>

          <!-- Invert -->
          <button
            @click="toggleInvert"
            class="menu-btn"
            :class="{ active: modes.invert }"
          >
            <i class="bi bi-circle"></i>
            <span>INVERTIR</span>
          </button>

          <!-- No Animations -->
          <button
            @click="toggleAnimations"
            class="menu-btn"
            :class="{ active: modes.noAnimations }"
          >
            <i class="bi bi-pause-circle"></i>
            <span>SIN ANIMACIONES</span>
          </button>

          <!-- Remove Styles -->
          <button @click="removeStyles" class="menu-btn">
            <i class="bi bi-trash"></i>
            <span>REMOVER ESTILOS</span>
          </button>

          <!-- Large Cursor -->
          <button
            @click="toggleLargeCursor"
            class="menu-btn"
            :class="{ active: modes.largeCursor }"
          >
            <i class="bi bi-cursor"></i>
            <span>CURSOR AMPLIADO</span>
          </button>

          <!-- Monochrome -->
          <button
            @click="toggleMonochrome"
            class="menu-btn"
            :class="{ active: modes.monochrome }"
          >
            <i class="bi bi-battery-half"></i>
            <span>MONOCROMÁTICO</span>
          </button>

          <!-- Sepia -->
          <button
            @click="toggleSepia"
            class="menu-btn"
            :class="{ active: modes.sepia }"
          >
            <i class="bi bi-image"></i>
            <span>SEPIA</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";

const isOpen = ref(false);
const fontSize = ref(100);

const modes = reactive({
  contrast: false,
  highlightLinks: false,
  grayscale: false,
  invert: false,
  noAnimations: false,
  largeCursor: false,
  monochrome: false,
  sepia: false,
});

// Font Size
const increaseFontSize = () => {
  if (fontSize.value < 150) {
    fontSize.value += 10;
    document.body.style.fontSize = `${fontSize.value}%`;
  }
};

const decreaseFontSize = () => {
  if (fontSize.value > 70) {
    fontSize.value -= 10;
    document.body.style.fontSize = `${fontSize.value}%`;
  }
};

// Toggle functions
const toggleContrast = () => {
  modes.contrast = !modes.contrast;
  document.body.classList.toggle("high-contrast", modes.contrast);
};

const toggleHighlightLinks = () => {
  modes.highlightLinks = !modes.highlightLinks;
  document.body.classList.toggle("highlight-links", modes.highlightLinks);
};

const toggleGrayscale = () => {
  modes.grayscale = !modes.grayscale;
  document.body.classList.toggle("grayscale", modes.grayscale);
};

const toggleInvert = () => {
  modes.invert = !modes.invert;
  document.body.classList.toggle("invert", modes.invert);
};

const toggleAnimations = () => {
  modes.noAnimations = !modes.noAnimations;
  document.body.classList.toggle("no-animations", modes.noAnimations);
};

const toggleLargeCursor = () => {
  modes.largeCursor = !modes.largeCursor;
  document.body.classList.toggle("large-cursor", modes.largeCursor);
};

const toggleMonochrome = () => {
  modes.monochrome = !modes.monochrome;
  document.body.classList.toggle("monochrome", modes.monochrome);
};

const toggleSepia = () => {
  modes.sepia = !modes.sepia;
  document.body.classList.toggle("sepia", modes.sepia);
};

const removeStyles = () => {
  // Toggle stylesheets off
  const stylesheets = document.querySelectorAll(
    'link[rel="stylesheet"], style',
  );
  stylesheets.forEach((sheet) => {
    sheet.disabled = !sheet.disabled;
  });
};

const resetAll = () => {
  // Reset font size
  fontSize.value = 100;
  document.body.style.fontSize = "100%";

  // Reset all modes
  Object.keys(modes).forEach((key) => {
    modes[key] = false;
  });

  // Remove all accessibility classes
  const classes = [
    "high-contrast",
    "highlight-links",
    "grayscale",
    "invert",
    "no-animations",
    "large-cursor",
    "monochrome",
    "sepia",
  ];
  classes.forEach((cls) => document.body.classList.remove(cls));

  // Re-enable stylesheets
  const stylesheets = document.querySelectorAll(
    'link[rel="stylesheet"], style',
  );
  stylesheets.forEach((sheet) => {
    sheet.disabled = false;
  });
};

// Load saved preferences
onMounted(() => {
  const saved = localStorage.getItem("accessibilityPrefs");
  if (saved) {
    const prefs = JSON.parse(saved);
    Object.assign(modes, prefs.modes || {});
    fontSize.value = prefs.fontSize || 100;

    // Apply saved settings
    document.body.style.fontSize = `${fontSize.value}%`;
    Object.entries(modes).forEach(([key, value]) => {
      if (value) {
        const classMap = {
          contrast: "high-contrast",
          highlightLinks: "highlight-links",
          grayscale: "grayscale",
          invert: "invert",
          noAnimations: "no-animations",
          largeCursor: "large-cursor",
          monochrome: "monochrome",
          sepia: "sepia",
        };
        document.body.classList.add(classMap[key]);
      }
    });
  }
});

// Save preferences on change
const savePrefs = () => {
  localStorage.setItem(
    "accessibilityPrefs",
    JSON.stringify({
      modes,
      fontSize: fontSize.value,
    }),
  );
};
</script>

<style scoped>
.accessibility-widget {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
}

.accessibility-toggle {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #22c55e;
  border: 3px solid #16a34a;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.accessibility-toggle:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
}

.accessibility-menu {
  position: absolute;
  top: 60px;
  right: 0;
  background: #2a2a2a;
  border-radius: 12px;
  padding: 16px;
  min-width: 380px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}

.menu-header {
  margin-bottom: 16px;
}

.close-btn {
  width: 100%;
  padding: 12px;
  background: transparent;
  border: 2px solid #555;
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #444;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.menu-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 12px;
  background: #3a3a3a;
  border: 2px solid #555;
  border-radius: 8px;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.menu-btn:hover {
  background: #4a4a4a;
  border-color: #666;
}

.menu-btn.active {
  background: #22c55e;
  border-color: #16a34a;
}

.menu-btn i {
  font-size: 1.2rem;
}

.menu-btn .btn-icon {
  font-size: 1.3rem;
  font-weight: 700;
}

/* Transition */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 480px) {
  .accessibility-menu {
    min-width: calc(100vw - 40px);
    left: 0;
    right: 0;
  }

  .accessibility-widget {
    left: 10px;
    top: 10px;
  }
}
</style>
