<template>
  <div
    class="game-card"
    role="listitem"
    :id="`game-card-${game.id}`"
    @click="handleCardClick"
    @keydown.enter="handleCardClick"
    @keydown.space="handleCardClick"
    tabindex="0"
  >
    <div class="game-card-media">
      <img
        :src="game.portadaUrl || game.imagenUrl"
        :alt="game.titulo"
        loading="lazy"
        class="game-card-img"
      />

      <div class="game-card-overlay">
        <h3 class="game-card-title">{{ game.titulo }}</h3>
        <p class="game-card-genres">
          {{ formatGenres(game.generos) }}
        </p>
      </div>

      <span v-if="game.descuento" class="discount-badge"
        >-{{ game.descuento }}%</span
      >
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";

const props = defineProps({
  game: {
    type: Object,
    required: true,
  },
});

const router = useRouter();

const handleCardClick = () => {
  router.push({ name: "GameDetail", params: { id: props.game.id } });
};

const formatGenres = (generos) => {
  if (!generos) return "";
  if (Array.isArray(generos)) return generos.join(", ");
  return generos;
};
</script>

<style scoped>
.game-card {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #000;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  height: 250px;
}

.game-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
}

.game-card:focus {
  outline: 3px solid var(--color-primary);
  outline-offset: 2px;
}

.game-card-media {
  position: relative;
  width: 100%;
  height: 100%;
}

.game-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
  display: block; /* Removes bottom space */
}

.game-card:hover .game-card-img {
  transform: scale(1.05);
}

.game-card-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.9) 0%,
    rgba(0, 0, 0, 0.7) 40%,
    transparent 100%
  );
  padding: 20px 15px 15px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  pointer-events: none; /* Allows clicks to pass through if needed, though card handles click */
}

.game-card-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 6px;
  line-height: 1.2;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.game-card-genres {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.discount-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #e74c3c;
  color: white;
  font-weight: 800;
  font-size: 0.9rem;
  padding: 4px 10px;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  z-index: 2;
}
</style>
