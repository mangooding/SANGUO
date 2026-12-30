// file: origins cannot upload textures to WebGL or export a tainted canvas.
const fs = require('node:fs');
const list = require('../data/portraits.json');
const webp = path => 'data:image/webp;base64,' + fs.readFileSync(path).toString('base64');
const assets = list.map((_,i)=>webp('art/people/'+(i+1)+'.webp'));
fs.writeFileSync('art/offline.js','window.offlineArt='+JSON.stringify([webp('art/sky.webp'),...assets.slice(0,603)])+';\n');
fs.writeFileSync('art/supplement.js','window.offlineArt.push(...'+JSON.stringify(assets.slice(603))+');\n');
