import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig({
 define:{'process.env.NODE_ENV':JSON.stringify('production')},
 plugins:[tailwindcss()],
 resolve:{alias:{'@':fileURLToPath(new URL('.',import.meta.url))}},
 build:{outDir:'assets/enhancements',emptyOutDir:true,lib:{entry:'src/enhancements.tsx',name:'PortfolioEnhancements',formats:['iife'],fileName:()=> 'site.js',cssFileName:'site'},minify:'esbuild',sourcemap:false},
});
