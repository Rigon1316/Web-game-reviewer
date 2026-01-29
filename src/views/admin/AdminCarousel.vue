<template>
  <div class="admin-container">
    <AdminSidebar />

    <div class="admin-content">
      <div class="admin-header">
        <h1><i class="bi bi-images"></i> Gestión del Carrusel</h1>
        <button @click="showCreateModal = true" class="btn btn-primary">
          <i class="bi bi-plus-lg"></i> Nuevo Slide
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Cargando...</span>
        </div>
      </div>

      <!-- Slides Grid -->
      <div v-else class="slides-grid">
        <div
          v-for="slide in slides"
          :key="slide.id"
          class="slide-card"
          :class="{ inactive: !slide.activo }"
        >
          <div
            class="slide-preview"
            :style="{ backgroundImage: `url(${slide.imagenUrl})` }"
          >
            <div class="slide-overlay">
              <span class="slide-order">{{ slide.orden }}</span>
            </div>
          </div>
          <div class="slide-info">
            <h3>{{ slide.titulo || "Sin título" }}</h3>
            <p>{{ slide.subtitulo || "Sin subtítulo" }}</p>
            <div class="slide-actions">
              <span
                class="badge"
                :class="slide.activo ? 'bg-success' : 'bg-secondary'"
              >
                {{ slide.activo ? "Activo" : "Inactivo" }}
              </span>
              <div class="action-buttons">
                <button
                  @click="editSlide(slide)"
                  class="btn btn-sm btn-outline-secondary"
                >
                  <i class="bi bi-pencil"></i>
                </button>
                <button
                  @click="deleteSlide(slide.id)"
                  class="btn btn-sm btn-danger"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="!loading && slides.length === 0" class="empty-state">
        <i class="bi bi-images"></i>
        <p>No hay slides en el carrusel</p>
        <button @click="showCreateModal = true" class="btn btn-primary">
          Crear primer slide
        </button>
      </div>

      <!-- Create/Edit Modal -->
      <div
        v-if="showCreateModal || showEditModal"
        class="modal-overlay"
        @click.self="closeModal"
      >
        <div class="modal-content">
          <div class="modal-header">
            <h2>{{ showEditModal ? "Editar Slide" : "Nuevo Slide" }}</h2>
            <button @click="closeModal" class="btn-close"></button>
          </div>
          <form @submit.prevent="showEditModal ? updateSlide() : createSlide()">
            <div class="mb-3">
              <label class="form-label">URL de Imagen *</label>
              <input
                v-model="form.imagenUrl"
                type="url"
                class="form-control"
                required
                placeholder="https://..."
              />
              <small class="text-muted">Recomendado: 1920x500 px</small>
            </div>
            <div class="mb-3">
              <label class="form-label">Título</label>
              <input
                v-model="form.titulo"
                type="text"
                class="form-control"
                maxlength="150"
                placeholder="Título principal del slide"
              />
            </div>
            <div class="mb-3">
              <label class="form-label">Subtítulo</label>
              <input
                v-model="form.subtitulo"
                type="text"
                class="form-control"
                maxlength="300"
                placeholder="Descripción breve"
              />
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Texto del Botón</label>
                <input
                  v-model="form.textoBoton"
                  type="text"
                  class="form-control"
                  maxlength="50"
                  placeholder="Ver más"
                />
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">URL del Botón</label>
                <input
                  v-model="form.urlBoton"
                  type="text"
                  class="form-control"
                  placeholder="/ruta o https://..."
                />
              </div>
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Orden</label>
                <input
                  v-model.number="form.orden"
                  type="number"
                  class="form-control"
                  min="0"
                />
              </div>
              <div class="col-md-6 mb-3 d-flex align-items-end">
                <div class="form-check">
                  <input
                    v-model="form.activo"
                    type="checkbox"
                    class="form-check-input"
                    id="activo"
                  />
                  <label class="form-check-label" for="activo"
                    >Activo (visible en el carrusel)</label
                  >
                </div>
              </div>
            </div>

            <!-- Preview -->
            <div
              v-if="form.imagenUrl"
              class="slide-preview-modal"
              :style="{ backgroundImage: `url(${form.imagenUrl})` }"
            >
              <div class="preview-overlay">
                <h4>{{ form.titulo || "Título" }}</h4>
                <p>{{ form.subtitulo || "Subtítulo" }}</p>
                <span v-if="form.textoBoton" class="preview-button">{{
                  form.textoBoton
                }}</span>
              </div>
            </div>

            <div class="modal-footer">
              <button
                type="button"
                @click="closeModal"
                class="btn btn-secondary"
              >
                Cancelar
              </button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                {{
                  saving
                    ? "Guardando..."
                    : showEditModal
                      ? "Actualizar"
                      : "Crear"
                }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useCarruselAPI } from "../../composables/useApi";
import AdminSidebar from "../../components/AdminSidebar.vue"; // Importar Sidebar

const carruselAPI = useCarruselAPI();

const slides = ref([]);
const loading = ref(true);
const saving = ref(false);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingId = ref(null);

const form = ref({
  imagenUrl: "",
  titulo: "",
  subtitulo: "",
  textoBoton: "",
  urlBoton: "",
  orden: 0,
  activo: true,
});

const loadSlides = async () => {
  loading.value = true;
  try {
    slides.value = await carruselAPI.getAllAdmin();
  } catch (error) {
    console.error("Error loading slides:", error);
    slides.value = [];
  } finally {
    loading.value = false;
  }
};

const resetForm = () => {
  form.value = {
    imagenUrl: "",
    titulo: "",
    subtitulo: "",
    textoBoton: "",
    urlBoton: "",
    orden: 0,
    activo: true,
  };
  editingId.value = null;
};

const closeModal = () => {
  showCreateModal.value = false;
  showEditModal.value = false;
  resetForm();
};

const createSlide = async () => {
  saving.value = true;
  try {
    await carruselAPI.create(form.value);
    closeModal();
    loadSlides();
  } catch (error) {
    console.error("Error creating slide:", error);
    alert("Error al crear el slide");
  } finally {
    saving.value = false;
  }
};

const editSlide = (slide) => {
  form.value = { ...slide };
  editingId.value = slide.id;
  showEditModal.value = true;
};

const updateSlide = async () => {
  saving.value = true;
  try {
    await carruselAPI.update(editingId.value, form.value);
    closeModal();
    loadSlides();
  } catch (error) {
    console.error("Error updating slide:", error);
    alert("Error al actualizar el slide");
  } finally {
    saving.value = false;
  }
};

const deleteSlide = async (id) => {
  if (!confirm("¿Estás seguro de eliminar este slide?")) return;
  try {
    await carruselAPI.delete(id);
    loadSlides();
  } catch (error) {
    console.error("Error deleting slide:", error);
    alert("Error al eliminar el slide");
  }
};

onMounted(() => {
  loadSlides();
});
</script>

<style scoped>
/* Estilos Layout Admin Copiados */
.admin-container {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg-body);
}

.admin-content {
  flex: 1;
  padding: 30px;
  overflow-y: auto;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--border-color);
}

.admin-header h1 {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 12px;
}

.admin-header h1 i {
  color: var(--color-primary);
}

.loading-state {
  display: flex;
  justify-content: center;
  padding: 60px;
}

.slides-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

/* ... */

.slide-card {
  background: white; /* Blanco puro explícito */
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.slide-info {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.slide-preview {
  height: 200px;
  background-size: cover;
  background-position: center;
  position: relative;
}

.slide-overlay {
  position: absolute;
  top: 10px;
  left: 10px;
}

.slide-actions {
  margin-top: auto;
  padding-top: 15px;
  border-top: 1px solid var(--border-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

/* ... */

.empty-state {
  text-align: center;
  padding: 60px;
  background: white; /* Blanco puro */
  border-radius: 12px;
  border: 1px solid var(--border-color);
}

/* ... */

.modal-content {
  background: white; /* Blanco puro */
  border-radius: 16px;
  width: 100%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 24px;
  color: #534859; /* Texto oscuro */
  box-shadow: var(--shadow-lg);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.modal-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-secondary);
  cursor: pointer;
}

.slide-preview-modal {
  height: 200px;
  background-size: cover;
  background-position: center;
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  margin-top: 16px;
}

.preview-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.2));
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 24px;
}

.preview-overlay h4 {
  color: #fff;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.preview-overlay p {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 16px;
}

.preview-button {
  display: inline-block;
  padding: 10px 24px;
  background: var(--color-primary);
  color: #fff;
  border-radius: 25px;
  font-weight: 600;
  width: fit-content;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.form-label {
  color: var(--text-primary);
  font-weight: 500;
}

.form-control {
  background: var(--bg-input);
  border-color: var(--border-color);
  color: var(--text-primary);
}

.form-control:focus {
  background: var(--bg-input);
  border-color: var(--color-primary);
  color: var(--text-primary);
}
</style>
