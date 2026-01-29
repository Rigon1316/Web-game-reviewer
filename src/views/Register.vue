<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <!-- Back Link -->
        <div class="mb-3">
          <RouterLink to="/" class="btn btn-link text-decoration-none">
            <i class="fas fa-arrow-left"></i> Volver al inicio
          </RouterLink>
        </div>

        <!-- Register Card -->
        <div class="card shadow-lg">
          <div class="card-body p-4">
            <h2 class="card-title text-center mb-4">
              <i class="bi bi-person-plus"></i> Crear Cuenta
            </h2>

            <!-- Alert Messages -->
            <div
              v-if="errorMessage"
              class="alert alert-danger alert-dismissible fade show"
              role="alert"
            >
              {{ errorMessage }}
              <button
                type="button"
                class="btn-close"
                @click="errorMessage = ''"
              ></button>
            </div>

            <div
              v-if="successMessage"
              class="alert alert-success alert-dismissible fade show"
              role="alert"
            >
              {{ successMessage }}
              <button
                type="button"
                class="btn-close"
                @click="successMessage = ''"
              ></button>
            </div>

            <form @submit.prevent="submitRegister">
              <!-- Username Input -->
              <div class="form-floating mb-3">
                <input
                  v-model="form.username"
                  type="text"
                  class="form-control"
                  id="registerUsername"
                  placeholder="Usuario"
                  required
                  :disabled="loading"
                />
                <label for="registerUsername">Usuario</label>
              </div>

              <!-- Email Input -->
              <div class="form-floating mb-3">
                <input
                  v-model="form.email"
                  type="email"
                  class="form-control"
                  id="registerEmail"
                  placeholder="Correo electrónico"
                  required
                  :disabled="loading"
                />
                <label for="registerEmail">Correo Electrónico</label>
              </div>

              <!-- Password Input -->
              <div class="form-floating mb-3">
                <input
                  v-model="form.password"
                  type="password"
                  class="form-control"
                  id="registerPassword"
                  placeholder="Contraseña"
                  required
                  :disabled="loading"
                />
                <label for="registerPassword">Contraseña</label>
              </div>

              <!-- Confirm Password Input -->
              <div class="form-floating mb-3">
                <input
                  v-model="form.confirmPassword"
                  type="password"
                  class="form-control"
                  id="registerConfirmPassword"
                  placeholder="Confirmar contraseña"
                  required
                  :disabled="loading"
                />
                <label for="registerConfirmPassword"
                  >Confirmar Contraseña</label
                >
              </div>

              <!-- Terms Checkbox -->
              <div class="form-check mb-3">
                <input
                  v-model="form.agreedToTerms"
                  class="form-check-input"
                  type="checkbox"
                  id="agreedToTerms"
                  required
                  :disabled="loading"
                />
                <label class="form-check-label" for="agreedToTerms">
                  Acepto los términos y condiciones
                </label>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                class="btn btn-primary w-100 mb-3"
                :disabled="loading"
              >
                <span v-if="loading">
                  <span class="spinner-border spinner-border-sm me-2"></span>
                  Registrando...
                </span>
                <span v-else>
                  <i class="bi bi-person-plus"></i> Crear Cuenta
                </span>
              </button>
            </form>

            <!-- Divider -->
            <div class="text-center mb-3">
              <span class="text-muted">¿Ya tienes cuenta?</span>
            </div>

            <!-- Login Link -->
            <RouterLink to="/login" class="btn btn-outline-primary w-100">
              <i class="bi bi-box-arrow-in-right"></i> Iniciar Sesión
            </RouterLink>
          </div>
        </div>

        <!-- Footer Text -->
        <p class="text-center text-muted mt-4 small">
          <i class="bi bi-shield-lock"></i> Tus datos están protegidos
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthAPI } from "../composables/useApi";

const router = useRouter();
const authAPI = useAuthAPI();

const form = ref({
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
  agreedToTerms: false,
});

const loading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

const submitRegister = async () => {
  // Validations
  if (!form.value.username || !form.value.email || !form.value.password) {
    errorMessage.value = "Por favor completa todos los campos";
    return;
  }

  if (form.value.password !== form.value.confirmPassword) {
    errorMessage.value = "Las contraseñas no coinciden";
    return;
  }

  if (form.value.password.length < 6) {
    errorMessage.value = "La contraseña debe tener al menos 6 caracteres";
    return;
  }

  if (!form.value.agreedToTerms) {
    errorMessage.value = "Debes aceptar los términos y condiciones";
    return;
  }

  loading.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const response = await authAPI.register({
      nombreUsuario: form.value.username,
      correo: form.value.email,
      contrasena: form.value.password,
    });

    if (response && (response.success || response.id)) {
      // Backend devuelve el usuario creado (con id) o success
      successMessage.value = "¡Cuenta creada correctamente! Redirigiendo...";
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } else {
      errorMessage.value = "Error al crear la cuenta. Intenta de nuevo.";
    }
  } catch (error) {
    errorMessage.value =
      error.message || "Error al registrarse. Intenta de nuevo.";
    console.error("Register error:", error);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.card {
  border: none;
  border-radius: 12px;
  background: rgba(154, 154, 154, 1);
  backdrop-filter: blur(10px);
  color: var(--text-primary);
  box-shadow: var(--shadow-lg);
}

.card-body {
  background: transparent;
  color: var(--text-primary);
}

/* Borrado .btn-primary para usar estilos globales (Coral Red) */

.form-floating > label {
  color: var(--text-secondary);
}

.form-control {
  background-color: var(--bg-input);
  color: var(--text-primary);
  border-color: var(--border-color);
}

.form-control:focus {
  background-color: var(--bg-input);
  color: var(--text-primary);
  border-color: var(--color-primary);
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
}

.form-control::placeholder {
  color: var(--text-muted);
}

.form-check-label {
  color: var(--text-primary);
}

.btn-link {
  color: var(--color-primary);
}
</style>
