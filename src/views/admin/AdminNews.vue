<template>
  <div class="admin-container">
    <AdminSidebar />

    <div class="admin-content">
      <div class="admin-header">
        <h1><i class="bi bi-newspaper"></i> Gestión de Noticias</h1>
        <button @click="showCreateModal = true" class="btn btn-primary">
          <i class="bi bi-plus-lg"></i> Nueva Noticia
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Cargando...</span>
        </div>
      </div>

      <!-- News Table -->
      <div v-else class="table-responsive">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="noticia in noticias" :key="noticia.id">
              <td>{{ noticia.id }}</td>
              <td>
                <div class="news-title-cell">
                  <img
                    v-if="noticia.imagenUrl"
                    :src="noticia.imagenUrl"
                    :alt="noticia.titulo"
                    class="news-thumbnail"
                  />
                  <span>{{ noticia.titulo }}</span>
                </div>
              </td>
              <td>{{ formatDate(noticia.fechaPublicacion) }}</td>
              <td>
                <span
                  class="badge"
                  :class="noticia.activo ? 'bg-success' : 'bg-secondary'"
                >
                  {{ noticia.activo ? "Activo" : "Inactivo" }}
                </span>
              </td>
              <td>
                <button
                  @click="editNoticia(noticia)"
                  class="btn btn-sm btn-primary me-1"
                >
                  <i class="bi bi-pencil"></i>
                </button>
                <button
                  @click="deleteNoticia(noticia.id)"
                  class="btn btn-sm btn-danger"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-if="!loading && noticias.length === 0" class="empty-state">
        <i class="bi bi-newspaper"></i>
        <p>No hay noticias registradas</p>
        <button @click="showCreateModal = true" class="btn btn-primary">
          Crear primera noticia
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
            <h2>{{ showEditModal ? "Editar Noticia" : "Nueva Noticia" }}</h2>
            <button @click="closeModal" class="btn-close"></button>
          </div>
          <form
            @submit.prevent="showEditModal ? updateNoticia() : createNoticia()"
          >
            <div class="mb-3">
              <label class="form-label">Título *</label>
              <input
                v-model="form.titulo"
                type="text"
                class="form-control"
                required
                maxlength="200"
              />
            </div>
            <div class="mb-3">
              <label class="form-label">Resumen</label>
              <input
                v-model="form.resumen"
                type="text"
                class="form-control"
                maxlength="300"
                placeholder="Breve descripción de la noticia"
              />
            </div>
            <div class="mb-3">
              <label class="form-label">Contenido</label>
              <textarea
                v-model="form.contenido"
                class="form-control"
                rows="5"
              ></textarea>
            </div>
            <div class="mb-3">
              <label class="form-label">URL de Imagen</label>
              <input
                v-model="form.imagenUrl"
                type="url"
                class="form-control"
                placeholder="https://..."
              />
            </div>
            <div class="mb-3 form-check">
              <input
                v-model="form.activo"
                type="checkbox"
                class="form-check-input"
                id="activo"
              />
              <label class="form-check-label" for="activo"
                >Activo (visible al público)</label
              >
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
import { useNoticiasAPI } from "../../composables/useApi";
import AdminSidebar from "../../components/AdminSidebar.vue"; // Importar Sidebar

const noticiasAPI = useNoticiasAPI();

const noticias = ref([]);
const loading = ref(true);
const saving = ref(false);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingId = ref(null);

const form = ref({
  titulo: "",
  resumen: "",
  contenido: "",
  imagenUrl: "",
  activo: true,
});

const loadNoticias = async () => {
  loading.value = true;
  try {
    noticias.value = await noticiasAPI.getAllAdmin();
  } catch (error) {
    console.error("Error loading noticias:", error);
    noticias.value = [];
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const resetForm = () => {
  form.value = {
    titulo: "",
    resumen: "",
    contenido: "",
    imagenUrl: "",
    activo: true,
  };
  editingId.value = null;
};

const closeModal = () => {
  showCreateModal.value = false;
  showEditModal.value = false;
  resetForm();
};

const createNoticia = async () => {
  saving.value = true;
  try {
    await noticiasAPI.create(form.value);
    closeModal();
    loadNoticias();
  } catch (error) {
    console.error("Error creating noticia:", error);
    alert("Error al crear la noticia");
  } finally {
    saving.value = false;
  }
};

const editNoticia = (noticia) => {
  form.value = { ...noticia };
  editingId.value = noticia.id;
  showEditModal.value = true;
};

const updateNoticia = async () => {
  saving.value = true;
  try {
    await noticiasAPI.update(editingId.value, form.value);
    closeModal();
    loadNoticias();
  } catch (error) {
    console.error("Error updating noticia:", error);
    alert("Error al actualizar la noticia");
  } finally {
    saving.value = false;
  }
};

const deleteNoticia = async (id) => {
  if (!confirm("¿Estás seguro de eliminar esta noticia?")) return;
  try {
    await noticiasAPI.delete(id);
    loadNoticias();
  } catch (error) {
    console.error("Error deleting noticia:", error);
    alert("Error al eliminar la noticia");
  }
};

onMounted(() => {
  loadNoticias();
});
</script>

<style scoped>
/* Estilos de Layout Admin copiados */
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

.table-responsive {
  background: var(--bg-card); /* Fondo sólido para la tabla */
  border-radius: 12px;
  box-shadow: var(--shadow-sm);
  padding: 10px;
}

.table {
  background: white !important; /* Forzar blanco */
  color: var(--text-primary);
  color: #534859 !important; /* Texto oscuro */
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 0;
}

.table th {
  background: #f8f9fa; /* Gris muy claro para encabezados */
  color: var(--color-anchor);
  font-weight: 700;
  padding: 16px;
  border-bottom: 2px solid var(--border-color);
}

.table td {
  background: white !important; /* Asegurar celdas blancas */
  padding: 16px;
  vertical-align: middle;
  border-color: var(--border-color);
  color: #534859 !important; /* Texto oscuro */
}

.table tr:hover td {
  background-color: #f8f9fa !important; /* Hover sutil */
}

.btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: white; /* Asegurar texto blanco en botones sólidos */
}

.btn-primary:hover {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.btn-danger {
  color: white;
}

/* Resto de estilos del modal y forms */
.news-title-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.news-thumbnail {
  width: 50px;
  height: 35px;
  object-fit: cover;
  border-radius: 6px;
}

.empty-state {
  text-align: center;
  padding: 60px;
  background: var(--bg-card);
  border-radius: 12px;
}

.empty-state i {
  font-size: 4rem;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 16px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: var(--bg-card);
  border-radius: 16px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 24px;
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
