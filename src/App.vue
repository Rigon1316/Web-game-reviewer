<template>
  <MatrixRain />
  <AccessibilityMenu />
  <Layout>
    <RouterView />
  </Layout>
</template>

<script setup>
import { onMounted } from "vue";
import Layout from "./components/Layout.vue";
import MatrixRain from "./components/MatrixRain.vue";
import AccessibilityMenu from "./components/AccessibilityMenu.vue";
import { useTheme } from "./composables/useTheme";

// Auto detect dark mode preference
const { initTheme } = useTheme();

onMounted(() => {
  initTheme();
});
</script>

<style>
/* Matrix rain floats behind everything */
</style>
