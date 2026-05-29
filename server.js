const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());

let cachedList = null;

async function getPokemonList() {
  if (cachedList) return cachedList;
  const response = await axios.get('https://pokeapi.co/api/v2/pokemon?limit=1302');
  cachedList = response.data.results;
  return cachedList;
}

app.get('/pokemon', async (req, res) => {
  try {
    const { name = '' } = req.query;
    const list = await getPokemonList();

    let results = list;

    if (name) {
      results = list.filter(p => p.name.includes(name.toLowerCase()));
    }

    results = results.slice(0, 20);

    const pokemon = results.map(p => {
      const id = p.url.split('/').filter(Boolean).pop();
      return {
        name: p.name,
        id: parseInt(id),
        image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
      };
    });

    res.json(pokemon);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/pokemon/:name', async (req, res) => {
  try {
    const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${req.params.name}`);
    res.json(response.data);
  } catch (err) {
    if (err.response && err.response.status === 404) {
      res.status(404).json({ error: 'Pokemon not found' });
    } else {
      res.status(500).json({ error: 'Server error' });
    }
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
