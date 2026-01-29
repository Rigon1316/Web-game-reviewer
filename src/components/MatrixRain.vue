<script setup>
import { onMounted, onBeforeUnmount, ref } from "vue";

const canvasRef = ref(null);
let intervalId = null;

onMounted(() => {
  const canvas = canvasRef.value;
  const ctx = canvas.getContext("2d");

  // Ajustar tamaño al de la ventana
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // Caracteres (Katakana + Latinos + Números)
  const katakana =
    "アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン";
  const latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const nums = "0123456789";
  const alphabet = katakana + latin + nums;

  const fontSize = 16;
  const columns = canvas.width / fontSize;

  // Array de caídas (inicia en 1)
  const rainDrops = Array(Math.floor(columns)).fill(1);

  const draw = () => {
    // Fondo negro semitransparente para el rastro
    ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(154, 154, 154, 1)"; // Color Verde Hacker
    ctx.font = fontSize + "px monospace";

    for (let i = 0; i < rainDrops.length; i++) {
      const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));

      // x = columna * ancho fuente, y = altura * alto fuente
      ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);

      // Reiniciar caída aleatoriamente si pasa el final de la pantalla
      if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        rainDrops[i] = 0;
      }

      rainDrops[i]++;
    }
  };

  // 30ms = ~30fps
  intervalId = setInterval(draw, 30);

  // Opcional: Manejar redimensionamiento de ventana
  window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
});

onBeforeUnmount(() => {
  if (intervalId) clearInterval(intervalId);
});
</script>

<template>
  <canvas ref="canvasRef" class="matrix-canvas"></canvas>
</template>

<style scoped>
.matrix-canvas {
  position: fixed;
  top: 0;
  left: 0;
  z-index: -1; /* Envía el canvas al fondo */
  width: 100%;
  height: 100%;
  background: black;
}
</style>
