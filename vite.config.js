import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        apiDesignPractice: resolve(__dirname, 'references/api-design-practice.html'),
        apiDesign: resolve(__dirname, 'references/api-design.html'),
        commonPatterns: resolve(__dirname, 'references/common-patterns.html'),
        coreConcepts: resolve(__dirname, 'references/core-concepts.html'),
        dataModeling: resolve(__dirname, 'references/data-modeling.html'),
        keyTechnologies: resolve(__dirname, 'references/key-technologies.html'),
      }
    }
  }
});
