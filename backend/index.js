/*
Simple Express backend that serves /api/books and /api/books/:id.
If MONGO_URI is provided in env, it will use MongoDB. Otherwise it reads scraper/books.json.
It also exposes POST /api/refresh which will attempt to run the scraper script (if available).
*/
require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { spawn } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const SCRAPER_JSON = path.join(__dirname, '..', 'scraper', 'books.json');

let booksCache = [];

// If MONGO_URI present, use Mongoose
if(MONGO_URI){
  const mongoose = require('mongoose');
  mongoose.connect(MONGO_URI, { dbName: process.env.MONGO_DB || 'bookexplorer', useNewUrlParser:true, useUnifiedTopology:true })
    .then(()=> console.log('Connected to MongoDB'))
    .catch(err=> console.error('Mongo connect err', err.message));
  const Book = require('./models/Book');
  // endpoints using DB
  app.get('/api/books', async (req, res)=>{
    try{
      const { page=1, limit=20, minPrice, maxPrice, rating, inStock, search } = req.query;
      const q = {};
      if(minPrice || maxPrice){
        q.price = {};
        if(minPrice) q.price.$gte = Number(minPrice);
        if(maxPrice) q.price.$lte = Number(maxPrice);
      }
      if(rating) q.rating = Number(rating);
      if(inStock !== undefined) q.inStock = inStock === 'true';
      if(search) q.$text = { $search: search };
      const skip = (Number(page)-1)*Number(limit);
      const items = await Book.find(q).skip(skip).limit(Number(limit));
      const total = await Book.countDocuments(q);
      res.json({ total, page: Number(page), limit: Number(limit), items });
    }catch(e){
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/books/:id', async (req, res)=>{
    try{
      const book = await Book.findById(req.params.id);
      if(!book) return res.status(404).json({ error: 'Not found' });
      res.json(book);
    }catch(e){
      res.status(500).json({ error: e.message });
    }
  });
} else {
  // No DB: load from scraper/books.json
  function loadBooks(){
    try{
      const raw = fs.readFileSync(SCRAPER_JSON, 'utf8');
      booksCache = JSON.parse(raw);
      // add an _id field for convenience
      booksCache = booksCache.map((b, idx) => ({ _id: idx.toString(), ...b }));
    }catch(e){
      console.warn('Could not load scraper/books.json. Run scraper first.');
      booksCache = [];
    }
  }
  loadBooks();

  app.get('/api/books', (req, res)=>{
    const { page=1, limit=20, minPrice, maxPrice, rating, inStock, search } = req.query;
    let results = booksCache.slice();

    if(minPrice) results = results.filter(b => b.price >= Number(minPrice));
    if(maxPrice) results = results.filter(b => b.price <= Number(maxPrice));
    if(rating) results = results.filter(b => b.rating >= Number(rating));
    if(inStock !== undefined) results = results.filter(b => (!!b.inStock) === (inStock === 'true'));
    if(search) results = results.filter(b => b.title.toLowerCase().includes(String(search).toLowerCase()));

    const total = results.length;
    const p = Number(page);
    const lim = Number(limit);
    const paged = results.slice((p-1)*lim, p*lim);
    res.json({ total, page: p, limit: lim, items: paged });
  });

  app.get('/api/books/:id', (req, res)=>{
    const book = booksCache.find(b => b._id === req.params.id);
    if(!book) return res.status(404).json({ error: 'Not found' });
    res.json(book);
  });
}

// POST /api/refresh - try to run the scraper and reload JSON. (Requires node & path)
app.post('/api/refresh', (req, res)=>{
  const scraperPath = process.env.SCRAPER_PATH || path.join(__dirname, '..', 'scraper', 'scraper.js');
  if(!fs.existsSync(scraperPath)) return res.status(400).json({ error: 'Scraper script not found at ' + scraperPath });
  const node = process.execPath;
  const child = spawn(node, [scraperPath], { cwd: path.join(__dirname, '..', 'scraper') });
  let out = '';
  child.stdout.on('data', d => out += d.toString());
  child.stderr.on('data', d => out += d.toString());
  child.on('close', code => {
    // reload JSON if available
    try{ loadBooks(); }catch(e){/*ignore*/ }
    res.json({ ok: true, code, output: out.slice(0, 2000) });
  });
});

// health
app.get('/health', (req, res)=> res.json({ ok:true }));

app.listen(PORT, ()=> console.log('Backend running on', PORT));
