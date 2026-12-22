const BASE = 'https://www.themealdb.com/api/json/v1/1';

async function get(path) {
  const res = await fetch(`${BASE}/${path}`);
  if (!res.ok) throw new Error('Request failed');
  return (await res.json()).meals || [];
}

export const ingredientImage = (name) =>
  `https://www.themealdb.com/images/ingredients/${encodeURIComponent(name)}-Small.png`;

export const getMeal = async (id) => (await get(`lookup.php?i=${id}`))[0];
export const randomMeal = async () => (await get('random.php'))[0];

// The free key filters by one ingredient at a time,
// so we ask once per ingredient and rank by number of matches.
export async function findRecipes(ingredients, filter) {
  const lists = await Promise.all(
    ingredients.map((i) => get(`filter.php?i=${encodeURIComponent(i.replaceAll(' ', '_'))}`))
  );
  const found = new Map();
  lists.forEach((list, n) =>
    list.forEach((meal) => {
      const item = found.get(meal.idMeal) || { ...meal, matched: [] };
      item.matched.push(ingredients[n]);
      found.set(meal.idMeal, item);
    })
  );
  let results = [...found.values()];
  if (filter !== 'all') {
    const paths = filter === 'veg'
      ? ['filter.php?c=Vegetarian', 'filter.php?c=Vegan']
      : ['filter.php?a=Indian'];
    const allowed = new Set((await Promise.all(paths.map(get))).flat().map((m) => m.idMeal));
    results = results.filter((m) => allowed.has(m.idMeal));
  }
  return results.sort((a, b) => b.matched.length - a.matched.length).slice(0, 24);
}
