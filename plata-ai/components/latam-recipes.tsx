'use client';
import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ClipboardList, LockKeyhole, ShoppingBasket, Utensils } from 'lucide-react';
import type { PlanCode } from '@/lib/billing/plans';
import { LATAM_RECIPES, WEEKLY_MENU, WEEKLY_SHOPPING_LIST, type RecipeCategory } from '@/lib/nutrition/recipes';
const categories: Array<'Todas' | RecipeCategory> = ['Todas','Desayuno','Almuerzo','Cena','Snack'];
export default function LatamRecipes({ plan }: { plan: PlanCode }) {
 const [category,setCategory]=useState<'Todas'|RecipeCategory>('Todas');
 const paid=plan!=='free';
 const freeRecipeIds = ['avena-banano','pollo-arroz','tortilla-verduras','fruta-mani'];
 const visible=useMemo(()=>LATAM_RECIPES.filter(recipe=>paid||freeRecipeIds.includes(recipe.id)).filter(recipe=>category==='Todas'||recipe.category===category),[paid,category]);
 const byId=new Map(LATAM_RECIPES.map(recipe=>[recipe.id,recipe]));
 return <section className="life-card latam-recipes" id="recetarios">
  <div className="life-card-heading"><div className="life-icon finance"><BookOpen size={20}/></div><div><h3>Recetario LATAM</h3><p>Ideas prácticas con ingredientes cotidianos de Latinoamérica</p></div></div>
  <div className="recipe-intro"><span><Utensils size={16}/>{paid?'13 preparaciones disponibles':'Colección inicial gratuita'}</span><p>Recetas orientativas. Ajusta porciones e ingredientes según tus preferencias, disponibilidad y necesidades.</p></div>
  <div className="recipe-filters" role="group" aria-label="Filtrar recetas">{categories.map(item=><button type="button" key={item} className={category===item?'selected':''} onClick={()=>setCategory(item)}>{item}</button>)}</div>
  <div className="recipe-grid">{visible.map(recipe=><details className="recipe-card" key={recipe.id}>
   <summary><span className="recipe-category">{recipe.category}</span><b>{recipe.title}</b><small>{recipe.prepMinutes} min · {recipe.servings} porción(es)</small></summary>
   <div className="recipe-body"><p>{recipe.description}</p><div className="recipe-nutrition"><span>≈ {recipe.nutrition.kcal} kcal</span><span>{recipe.nutrition.proteinG} g proteína</span><span>{recipe.nutrition.fiberG} g fibra</span></div><b>Ingredientes</b><ul>{recipe.ingredients.map(v=><li key={v}>{v}</li>)}</ul><b>Preparación</b><ol>{recipe.steps.map(v=><li key={v}>{v}</li>)}</ol></div>
  </details>)}</div>
  {!paid&&<div className="recipe-upgrade"><LockKeyhole size={17}/><span>Pro y Premium desbloquean el recetario ampliado con 13 preparaciones.</span></div>}
  {plan==='premium'?<>
   <div className="recipe-subheading"><ClipboardList size={18}/><div><b>Menú semanal orientativo</b><small>Desayunos, almuerzos y cenas de la biblioteca.</small></div></div>
   <div className="weekly-menu">{WEEKLY_MENU.map(day=><article key={day.day}><b>{day.day}</b><span>Desayuno · {byId.get(day.breakfast)?.title}</span><span>Almuerzo · {byId.get(day.lunch)?.title}</span><span>Cena · {byId.get(day.dinner)?.title}</span></article>)}</div>
   <div className="shopping-list"><div><ShoppingBasket size={18}/><b>Lista de compras sugerida</b></div><ul>{WEEKLY_SHOPPING_LIST.map(v=><li key={v}><CheckCircle2 size={13}/>{v}</li>)}</ul></div>
   <div className="nutrition-education"><b>Guía educativa de equilibrio y control de peso</b><p>Los cambios sostenibles suelen apoyarse en hábitos consistentes: variedad de alimentos, verduras y frutas, fuentes de proteína, fibra, hidratación, descanso y actividad física que puedas mantener.</p><p>El déficit energético moderado es un concepto educativo, no una pauta individual. Evita restricciones extremas y consulta a un profesional para adaptar cantidades o necesidades particulares.</p></div>
  </>:plan==='pro'?<div className="recipe-upgrade"><LockKeyhole size={17}/><span>Premium incluye menú semanal, lista de compras y guía educativa de control de peso.</span></div>:null}
  <p className="recipe-disclaimer">Valores nutricionales aproximados por porción; varían según marcas, ingredientes y preparación. Este contenido es educativo y no sustituye una evaluación nutricional.</p>
 </section>;
}
