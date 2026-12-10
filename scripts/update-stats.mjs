// Pulls Set Sail's rating, review count and installs from Google Play
// and writes them to assets/set-sail-stats.json for the website.
import gplay from 'google-play-scraper';
import { writeFileSync } from 'node:fs';

const app = await gplay.app({ appId: 'com.TheSleepingFox.SetSail', lang: 'en', country: 'us' });
const stats = {
  rating: app.score ? app.score.toFixed(1) : null,
  reviews: app.ratings ? String(app.ratings) : null,
  installs: app.installs || null,
  updated: new Date().toISOString().slice(0, 10),
};
if (!stats.rating && !stats.installs) throw new Error('No stats returned; keeping old file');
writeFileSync('assets/set-sail-stats.json', JSON.stringify(stats) + '\n');
console.log(stats);
