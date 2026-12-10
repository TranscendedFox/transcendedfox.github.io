// Pulls Set Sail's rating, review count and installs from Google Play
// and writes them to assets/set-sail-stats.json for the website.
// Any value Google doesn't return keeps its previous value.
import gplay from 'google-play-scraper';
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'assets/set-sail-stats.json';
let prev = {};
try { prev = JSON.parse(readFileSync(FILE, 'utf8')); } catch {}

const app = await gplay.app({ appId: 'com.TheSleepingFox.SetSail' });
const rating = app.score ? app.score.toFixed(1) : (app.scoreText || null);
const reviews = app.ratings || app.reviews;

const stats = {
  rating: rating || prev.rating || '4.5',
  reviews: reviews ? String(reviews) : (prev.reviews || '42'),
  installs: app.installs || prev.installs || '1K+',
  updated: new Date().toISOString().slice(0, 10),
};
writeFileSync(FILE, JSON.stringify(stats) + '\n');
console.log({ scraped: { score: app.score, scoreText: app.scoreText, ratings: app.ratings, reviews: app.reviews, installs: app.installs }, saved: stats });
