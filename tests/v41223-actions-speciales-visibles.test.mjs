// V41.22.3 — les choix sans recette restent immédiatement visibles sous les quatre sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const start=app.indexOf('function openMealPickerV4116(');
const end=app.indexOf('function pickMeal(index){',start);
assert.ok(start>0&&end>start,'compositeur de repas non trouvé');
const composer=app.slice(start,end);

function open(kind='recipes'){
 let shown=null;const week={meals:Array(14).fill(null)};
 const context={
  getWeek:()=>week,mealCanEditV4117:()=>true,isMealDoneV41:()=>false,
  menuMealLabelV411:()=> 'Repas du jour',html:s=>String(s),
  mealComposerVisualV4119:()=>'<section>Mon assiette</section>',
  mealPickerBodyV4121:(_index,mode)=>'<div id="mock-picker">'+mode+'</div>',
  showModal:(title,body)=>{shown={title,body}},toast:()=>{}
 };
 runInNewContext(composer+';openMealPickerV4116(0,'+JSON.stringify(kind)+')',context);
 assert.ok(shown);
 return shown.body;
}

test('Pas de repas et Repas commandé immédiatement après les 4 onglets et avant les plats',()=>{
 const body=open('recipes');
 const nav=body.indexOf('<nav class="v4121-source-nav');
 const endNav=body.indexOf('</nav>',nav);
 const special=body.indexOf('class="v4123-special-actions',endNav);
 const noMeal=body.indexOf('data-action="mark-no-meal"');
 const ordered=body.indexOf('data-action="v41171-mark-ordered"');
 const picker=body.indexOf('id="v4121PickerPanel"');
 assert.ok(nav>=0&&endNav>nav&&special>endNav&&noMeal>special&&ordered>noMeal&&picker>ordered);
 assert.doesNotMatch(body,/<details[^>]*v4121-special-choices/);
 assert.equal((body.match(/data-action="mark-no-meal"/g)||[]).length,1);
 assert.equal((body.match(/data-action="v41171-mark-ordered"/g)||[]).length,1);
 assert.match(body,/Restaurant, invitation, sortie/);
 assert.match(body,/Sans recette ni courses à générer/);
});
test('Les deux boutons restent affichés dans les 4 catégories',()=>{
 for(const mode of ['recipes','leftovers','frozen','products']){
  const body=open(mode);
  assert.match(body,new RegExp('id="mock-picker">'+mode));
  assert.ok(body.indexOf('v4123-special-actions')<body.indexOf('id="mock-picker"'),mode);
  for(const name of ['Plat','Restes','Congélateur','Produit']) assert.ok(body.includes(name),name);
  assert.match(body,/data-action="mark-no-meal"/);
  assert.match(body,/data-action="v41171-mark-ordered"/);
 }
});
test('Deux colonnes strictement égales, y compris sur les petits iPhone, et barre persistante',()=>{
 assert.match(css,/\.modal\.v4116-menu-modal \.v4123-special-actions\.v41171-choices-actions\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:375px\)\s*\{[^}]*\.v4123-special-actions\.v41171-choices-actions\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/\.modal\.v4116-menu-modal \.v4123-composer-dock\s*\{[^}]*position:sticky/);
});
test('Aucun nouvel état métier ni aucune écriture à la création des boutons',()=>{
 assert.doesNotMatch(composer,/persist\(|state\.products\s*=|state\.weeks\s*=/);
 assert.match(app,/else if\(mode==='mark-no-meal'\)/);
 assert.match(app,/else if\(mode==='v41171-mark-ordered'\)/);
 assert.doesNotThrow(()=>new Function(app));
});
test('La PWA iPhone renouvelle bien son cache pour afficher les deux boutons',()=>{
 for(const value of [index,sw]){
  assert.match(value,/styles\.css\?v=20261201-41-22-3-actions/);
  assert.match(value,/app\.js\?v=20261201-41-22-3-actions/);
 }
 assert.match(sw,/menus-drive-v41-22-3-actions-20261201/);
});
