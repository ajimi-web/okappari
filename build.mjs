import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'none' });
const js = '/* 陸っぱり釣行記 / includes three.js (MIT) https://threejs.org */\n' + r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'); const css = (await build({ entryPoints: ['src/style.css'], minify: true, write: false, charset: 'utf8' })).outputFiles[0].text;
const h = fs.readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js); fs.writeFileSync('index.html', h); console.log('index.html', (h.length / 1024).toFixed(0) + 'KB');
