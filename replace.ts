import fs from "fs";
import path from "path";

function walk(dir: string) {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else {
      if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
        results.push(fullPath);
      }
    }
  });
  return results;
}

const files = walk('./src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/emerald/g, 'blue');
  content = content.replace(/teal/g, 'cyan');
  
  // Theme replacements
  content = content.replace(/bg-\[\#020805\]/g, 'bg-slate-50 dark:bg-[#020805]');
  content = content.replace(/bg-\[\#070c15\]/g, 'bg-slate-100 dark:bg-[#070c15]');
  
  content = content.replace(/text-slate-100/g, 'text-slate-800 dark:text-slate-100');
  content = content.replace(/text-slate-200/g, 'text-slate-700 dark:text-slate-200');
  content = content.replace(/text-slate-300/g, 'text-slate-600 dark:text-slate-300');
  content = content.replace(/text-slate-400/g, 'text-slate-500 dark:text-slate-400');
  content = content.replace(/text-slate-105/g, 'text-slate-900 dark:text-slate-100');
  content = content.replace(/text-white(?!\/)/g, 'text-slate-900 dark:text-white');
  
  content = content.replace(/bg-white\/5/g, 'bg-black/5 dark:bg-white/5');
  content = content.replace(/bg-white\/10/g, 'bg-black/10 dark:bg-white/10');
  content = content.replace(/bg-white\/20/g, 'bg-black/20 dark:bg-white/20');
  content = content.replace(/border-white\/10/g, 'border-black/5 dark:border-white/10');
  content = content.replace(/border-white\/20/g, 'border-black/10 dark:border-white/20');
  content = content.replace(/border-white\/50/g, 'border-black/30 dark:border-white/50');
  
  content = content.replace(/bg-black\/20/g, 'bg-slate-200/50 dark:bg-black/20');
  content = content.replace(/bg-black\/40/g, 'bg-slate-200/70 dark:bg-black/40');
  content = content.replace(/bg-black\/50/g, 'bg-slate-300/50 dark:bg-black/50');
  content = content.replace(/bg-black\/80/g, 'bg-slate-100/80 dark:bg-black/80');
  content = content.replace(/bg-black\/90/g, 'bg-slate-50/90 dark:bg-black/90');
  
  fs.writeFileSync(file, content);
});
console.log("Replaced colors and added light mode prefix.");

