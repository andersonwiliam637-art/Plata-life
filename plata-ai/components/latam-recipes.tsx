'use client';
import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ClipboardList, LockKeyhole, ShoppingBasket, Utensils } from 'lucide-react';
import type { PlanCode } from '@/lib/billing/plans';
type RecipeCategory = 'Desayuno' | 'Almuerzo' | 'Cena' | 'Snack';
type Recipe = {
 id:string; title:string; category:RecipeCategory; description:string; servings:number; prepMinutes:number;
 ingredients:string[]; steps:string[]; nutrition:{kcal:number;proteinG:number;fiberG:number}
};
type MenuDay = {day:string;breakfast:string;lunch:string;dinner:string};
const categories: Array<'Todas' | RecipeCategory> = ['Todas','Desayuno','Almuerzo','Cena','Snack'];
export default function LatamRecipes({ plan }: { plan: PlanCode }) {
 const [category,setCategory]=useState<'Todas'|RecipeCategory>('Todas');
 const [recipes,setRecipes]=useState<Recipe[]>([]);
 const [weeklyMenu,setWeeklyMenu]=useState<MenuDay[]>([]);
 const [shoppingList,setShoppingList]=useState<string[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  setLoading(true);setError('');
  fetch('/api/nutrition/recipes',{cache:'no-store'}).then(async response=>{
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'No se pudo cargar el recetario.');
   return data;
  }).then(data=>{
   if(!active)return;
   setRecipes(Array.isArray(data.recipes)?data.recipes:[]);
   setWeeklyMenu(Array.isArray(data.weeklyMenu)?data.weeklyMenu:[]);
   setShoppingList(Array.isArray(data.shoppingList)?data.shoppingList:[]);
  }).catch(cause=>{if(active)setError(cause instanceof Error?cause.message:'No se pudo cargar el recetario.');})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[plan]);
 const visible=useMemo(()=>recipes.filter(recipe=>category==='Todas'||recipe.category===category),[recipes,category]);
 const byId=new Map(recipes.map(recipe=>[recipe.id,recipe]));
 return <section className="life-card latam-recipes" id="recetarios">
  <div className="life-card-heading"><div className="life-icon finance"><BookOpen size={20}/></div><div><h3>Recetario LATAM</h3><p>Ideas prácticas con ingredientes cotidianos de Latinoamérica</p></div></div>
  <div className="recipe-intro"><span><Utensils size={16}/>{loading?'Cargando colección…':plan==='free'?'Colección inicial gratuita':'13 preparaciones disponibles'}</span><p>Recetas orientativas. Ajusta porciones e ingredientes según tus preferencias, disponibilidad y necesidades.</p></div>
  {error&&<p className="life-alert error">{error}</p>}
  <div className="recipe-filters" role="group" aria-label="Filtrar recetas">{categories.map(item=><button type="button" key={item} className={category===item?'selected':''} onClick={()=>setCategory(item)}>{item}</button>)}</div>
  {loading?<p className="life-muted">Cargando recetas autorizadas para tu plan…</p>:<div className="recipe-grid">{visible.map(recipe=><details className="recipe-card" key={recipe.id}>
   <summary><span className="recipe-category">{recipe.category}</span><b>{recipe.title}</b><small>{recipe.prepMinutes} min · {recipe.servings} porción(es)</small></summary>
   <div className="recipe-body"><p>{recipe.description}</p><div className="recipe-nutrition"><span>≈ {recipe.nutrition.kcal} kcal</span><span>{recipe.nutrition.proteinG} g proteína</span><span>{recipe.nutrition.fiberG} g fibra</span></div><b>Ingredientes</b><ul>{recipe.ingredients.map(v=><li key={v}>{v}</li>)}</ul><b>Preparación</b><ol>{recipe.steps.map(v=><li key={v}>{v}</li>)}</ol></div>
  </details>)}</div>}
  {!loading&&plan==='free'&&<div className="recipe-upgrade"><LockKeyhole size={17}/><span>Pro y Premium desbloquean el recetario ampliado con 13 preparaciones.</span></div>}
  {plan==='premium'?<>
   <div className="recipe-subheading"><ClipboardList size={18}/><div><b>Menú semanal orientativo</b><small>Desayunos, almuerzos y cenas de la biblioteca.</small></div></div>
   <div className="weekly-menu">{weeklyMenu.map(day=><article key={day.day}><b>{day.day}</b><span>Desayuno · {byId.get(day.breakfast)?.title}</span><span>Almuerzo · {byId.get(day.lunch)?.title}</span><span>Cena · {byId.get(day.dinner)?.title}</span></article>)}</div>
   <div className="shopping-list"><div><ShoppingBasket size={18}/><b>Lista de compras sugerida</b></div><ul>{shoppingList.map(v=><li key={v}><CheckCircle2 size={13}/>{v}</li>)}</ul></div>
   <div className="nutrition-education"><b>Guía educativa de equilibrio y control de peso</b><p>Los cambios sostenibles suelen apoyarse en hábitos consistentes: variedad de alimentos, verduras y frutas, fuentes de proteína, fibra, hidratación, descanso y actividad física que puedas mantener.</p><p>El déficit energético moderado es un concepto educativo, no una pauta individual. Evita restricciones extremas y consulta a un profesional para adaptar cantidades o necesidades particulares.</p></div>
  </>:plan==='pro'?<div className="recipe-upgrade"><LockKeyhole size={17}/><span>Premium incluye menú semanal, lista de compras y guía educativa de control de peso.</span></div>:null}
  <p className="recipe-disclaimer">Valores nutricionales aproximados por porción; varían según marcas, ingredientes y preparación. Este contenido es educativo y no sustituye una evaluación nutricional.</p>
 </section>;
}
