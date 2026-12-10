// Pulls rating, review count and installs for each game from Google Play
// and writes them to assets/<key>-stats.json for the website.
// Any value Google doesn't return keeps its previous value.
// Also saves each game's store icon to assets/<key>-icon.png if it is missing.
import gplay from 'google-play-scraper';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const APPS = [
  { key: 'set-sail', appId: 'com.TheSleepingFox.SetSail', fetchIcon: false },
  { key: 'qb', appId: 'com.TheSleepingFox.qb', fetchIcon: true },
];

for (const { key, appId, fetchIcon } of APPS) {
  const file = `assets/${key}-stats.json`;
  let prev = {};
  try { prev = JSON.parse(readFileSync(file, 'utf8')); } catch {}
  try {
    const app = await gplay.app({ appId });
    const rating = app.score ? app.score.toFixed(1) : (app.scoreText || null);
    const reviews = app.ratings || app.reviews;
    const stats = {
      rating: rating || prev.rating || null,
      reviews: reviews ? String(reviews) : (prev.reviews || null),
      installs: app.installs || prev.installs || null,
      updated: new Date().toISOString().slice(0, 10),
    };
    writeFileSync(file, JSON.stringify(stats) + '\n');
    console.log(key, { scraped: { score: app.score, scoreText: app.scoreText, ratings: app.ratings, reviews: app.reviews, installs: app.installs }, saved: stats });

    const iconFile = `assets/${key}-icon.png`;
    if (fetchIcon && app.icon && !existsSync(iconFile)) {
      const res = await fetch(app.icon.replace(/=[^=]*$/, '') + '=w256-h256');
      if (res.ok) { writeFileSync(iconFile, Buffer.from(await res.arrayBuffer())); console.log('saved', iconFile); }
    }
  } catch (e) {
    console.error(key, 'failed:', e.message);
  }
}
