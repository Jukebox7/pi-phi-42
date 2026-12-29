import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Chemins relatifs : le même build marche sur un sous-domaine ou sous un chemin (/loto/)
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] });
