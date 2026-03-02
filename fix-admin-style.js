const fs = require('fs');
let content = fs.readFileSync('src/app/admin/page.tsx', 'utf8');

// Colors
content = content.replace(/bg-\[#050510\]/g, 'bg-[#000000]');
content = content.replace(/text-\[#ff4444\]/g, 'text-[#ea580c]');
content = content.replace(/text-red-400/g, 'text-[#ea580c]');
content = content.replace(/border-red-500\/30/g, 'border-[#ea580c]/30');
content = content.replace(/bg-red-500\/10/g, 'bg-[#ea580c]/10');
content = content.replace(/text-red-500/g, 'text-[#ea580c]');

// Zinc to vintage darks
content = content.replace(/bg-zinc-900\/50/g, 'vintage-panel');
content = content.replace(/border-zinc-800/g, 'border-[#ea580c]/20');
content = content.replace(/hover:bg-zinc-900/g, 'hover:bg-[#111111]');
content = content.replace(/bg-zinc-900\/90/g, 'bg-[#111111]/90');
content = content.replace(/bg-zinc-900/g, 'bg-[#111111]');
content = content.replace(/border-zinc-700/g, 'border-[#ea580c]/20');
content = content.replace(/bg-zinc-800/g, 'bg-[#1a1208]');

// Header text
content = content.replace(/from-red-500 to-orange-500/g, '');
content = content.replace(/text-transparent bg-clip-text bg-gradient-to-r/g, 'text-[#ea580c] glow-orange');
content = content.replace(/text-\[#ff5555\]/g, 'text-[#ea580c] glow-orange');
content = content.replace(/text-\[#ffaa00\]/g, 'text-[#ff6b00] glow-orange');

fs.writeFileSync('src/app/admin/page.tsx', content);
