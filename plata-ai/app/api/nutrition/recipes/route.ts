import { NextResponse } from 'next/server';
import { getAppUserContext } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';
import { getBillingSummary } from '@/lib/billing/entitlements';
import { LATAM_RECIPES, WEEKLY_MENU, WEEKLY_SHOPPING_LIST } from '@/lib/nutrition/recipes';

export const runtime = 'nodejs';
const FREE_RECIPE_IDS = new Set(['avena-banano', 'pollo-arroz', 'tortilla-verduras', 'fruta-mani']);

export async function GET() {
  const user = await authenticatedUser();
  if (!user) return unauthorized();

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const billing = await getBillingSummary(sql, appUserId);
    const recipes = billing.plan === 'free'
      ? LATAM_RECIPES.filter((recipe) => FREE_RECIPE_IDS.has(recipe.id))
      : LATAM_RECIPES;

    return NextResponse.json({
      plan: billing.plan,
      recipes,
      weeklyMenu: billing.plan === 'premium' ? WEEKLY_MENU : [],
      shoppingList: billing.plan === 'premium' ? WEEKLY_SHOPPING_LIST : [],
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('nutrition recipes GET failed', error);
    return NextResponse.json({ error: 'No se pudo cargar el recetario.' }, { status: 503 });
  }
}
