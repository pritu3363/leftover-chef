'use client';

import { useEffect, useState } from 'react';
import { FaHeart, FaRegHeart, FaSearch, FaYoutube, FaLeaf, FaUtensils, FaTimes, FaPlus, FaDice, FaCarrot, FaMagic } from 'react-icons/fa';
import { GiCookingPot, GiChefToque, GiIndiaGate } from 'react-icons/gi';
import { findRecipes, getMeal, randomMeal, ingredientImage } from '../api';

const PANTRY = ['Chicken', 'Eggs', 'Rice', 'Potatoes', 'Tomatoes', 'Onion', 'Garlic', 'Cheese',
  'Milk', 'Butter', 'Carrots', 'Mushrooms', 'Paneer', 'Bread', 'Flour', 'Lentils', 'Chickpeas', 'Spinach'];

const FILTERS = [
  { id: 'all', label: 'All food', Icon: FaUtensils },
  { id: 'veg', label: 'Veg only', Icon: FaLeaf },
  { id: 'indian', label: 'Indian', Icon: GiIndiaGate },
];

const title = (s) => s.trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export default function Home() {
  const [picked, setPicked] = useState([]);
  const [custom, setCustom] = useState('');
  const [filter, setFilter] = useState('all');
  const [recipes, setRecipes] = useState(null);
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(null);
  const [saved, setSaved] = useState([]);
  const [hero, setHero] = useState(null);

  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem('saved')) || []); } catch {}
    randomMeal().then(setHero).catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggle = (name) =>
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  const addCustom = (e) => {
    e.preventDefault();
    const name = title(custom);
    if (name && !picked.includes(name)) setPicked([...picked, name]);
    setCustom('');
  };

  const search = async () => {
    setStatus('loading');
    setRecipes(null);
    try {
      setRecipes(await findRecipes(picked, filter));
      setStatus('');
      setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch {
      setStatus('error');
    }
  };

  const show = async (id) => {
    try { setOpen(await getMeal(id)); } catch { setStatus('error'); }
  };

  const surprise = async () => {
    try { setOpen(await randomMeal()); } catch { setStatus('error'); }
  };

  const save = (meal) => {
    const next = saved.some((s) => s.idMeal === meal.idMeal)
      ? saved.filter((s) => s.idMeal !== meal.idMeal)
      : [...saved, { idMeal: meal.idMeal, strMeal: meal.strMeal, strMealThumb: meal.strMealThumb }];
    setSaved(next);
    try { localStorage.setItem('saved', JSON.stringify(next)); } catch {}
  };

  const Card = ({ meal }) => {
    const liked = saved.some((s) => s.idMeal === meal.idMeal);
    return (
      <article className="glass card">
        <button className="photo" onClick={() => show(meal.idMeal)}>
          <img src={meal.strMealThumb} alt={meal.strMeal} loading="lazy" />
        </button>
        <button className={`heart ${liked ? 'on' : ''}`} onClick={() => save(meal)} aria-label="Save recipe">
          {liked ? <FaHeart /> : <FaRegHeart />}
        </button>
        <h3>{meal.strMeal}</h3>
        {meal.matched && <p className="match">Uses: {meal.matched.join(', ')}</p>}
        <button className="btn small" onClick={() => show(meal.idMeal)}>View recipe</button>
      </article>
    );
  };

  const steps = open?.strInstructions?.split(/\r?\n/).map((s) => s.trim())
    .filter((s) => s && !/^(step\s*)?\d+\.?$/i.test(s));
  const items = open && Array.from({ length: 20 }, (_, i) => ({
    name: open[`strIngredient${i + 1}`]?.trim(),
    qty: open[`strMeasure${i + 1}`]?.trim(),
  })).filter((x) => x.name);

  return (
    <>
      <div className="blob one" /><div className="blob two" /><div className="blob three" />

           <nav className="glass nav">
        <span className="logo"><GiChefToque /> Leftover Chef</span>
      </nav>
        <span className="logo"><GiChefToque /> Leftover Chef</span>
        <div>
          <a href="#kitchen"><FaCarrot /> Kitchen</a>
          <a href="#saved"><FaHeart /> Saved ({saved.length})</a>
        </div>
      </nav>

      <main>
        <header className="hero">
          <div>
            <p className="script">Don&apos;t waste it, taste it!</p>
            <h1>Cook something <span className="grad">delicious</span> with what you have</h1>
            <p className="lead">Pick the ingredients in your kitchen. We find the recipes.</p>
            <a href="#kitchen" className="btn"><GiCookingPot /> Start cooking</a>
            <button className="btn ghost" onClick={surprise}><FaDice /> Surprise me</button>
          </div>
          {hero ? (
            <button className="glass plate" onClick={() => setOpen(hero)}>
              <img src={hero.strMealThumb} alt={hero.strMeal} />
              <span><FaMagic /> Today&apos;s pick: {hero.strMeal}</span>
            </button>
          ) : <div className="glass plate empty"><GiCookingPot /></div>}
        </header>

        <section id="kitchen" className="glass panel">
          <h2><span className="grad">What&apos;s in your kitchen?</span></h2>
          <div className="pantry">
            {[...new Set([...PANTRY, ...picked])].map((name) => (
              <button key={name} className={`chip ${picked.includes(name) ? 'on' : ''}`}
                aria-pressed={picked.includes(name)} onClick={() => toggle(name)}>
                <img src={ingredientImage(name)} alt="" onError={(e) => (e.target.style.visibility = 'hidden')} />
                {name}
              </button>
            ))}
          </div>
          <form onSubmit={addCustom}>
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add more (e.g. Ginger)" aria-label="Add ingredient" />
            <button className="btn ghost"><FaPlus /> Add</button>
          </form>
          <div className="row">
            {FILTERS.map(({ id, label, Icon }) => (
              <button key={id} className={`chip ${filter === id ? 'on' : ''}`} onClick={() => setFilter(id)}>
                <Icon /> {label}
              </button>
            ))}
          </div>
          <button className="btn big" disabled={!picked.length || status === 'loading'} onClick={search}>
            <FaSearch /> {status === 'loading' ? 'Cooking ideas…' : `Find recipes (${picked.length})`}
          </button>
          {status === 'error' && <p role="alert">Could not load recipes. Check your internet and try again.</p>}
        </section>

        <section id="results">
          {recipes && (
            <>
              <h2>{recipes.length ? <span className="grad">Recipes for you</span> : 'No recipe found. Try other ingredients or “All food”.'}</h2>
              <div className="grid">{recipes.map((m) => <Card key={m.idMeal} meal={m} />)}</div>
            </>
          )}
        </section>

        <section id="saved">
          <h2><span className="grad">Saved recipes</span></h2>
          {saved.length
            ? <div className="grid">{saved.map((m) => <Card key={m.idMeal} meal={m} />)}</div>
            : <p className="glass note">Tap the <FaRegHeart /> on any recipe to keep it here.</p>}
        </section>
      </main>

      <footer>Made with <FaHeart /> · Recipes and photos from <a href="https://www.themealdb.com">TheMealDB</a></footer>

      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="glass modal" role="dialog" aria-modal="true" aria-label={open.strMeal} onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setOpen(null)} aria-label="Close"><FaTimes /></button>
            <img className="cover" src={open.strMealThumb} alt={open.strMeal} />
            <h2><span className="grad">{open.strMeal}</span></h2>
            <p className="match">{open.strCategory} · {open.strArea}</p>
            <h3>Ingredients</h3>
            <ul>{items.map((x, i) => <li key={i}><b>{x.name}</b> {x.qty}</li>)}</ul>
            <h3>Method</h3>
            <ol>{steps?.map((s, i) => <li key={i}>{s}</li>)}</ol>
            {open.strYoutube && (
              <a className="btn" href={open.strYoutube} target="_blank" rel="noreferrer"><FaYoutube /> Watch video</a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
