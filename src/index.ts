import express from 'express';
import pokemonRoutes from './routes/PokeRoutes';

const app = express();
const PORT = 3000;
app.use(express.json());
app.use('/v1/pokemon', pokemonRoutes);
app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
});