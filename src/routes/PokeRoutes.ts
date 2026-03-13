import { Router } from 'express';
import { getPokemonInsights } from '../controllers/PokeControllers';

const router = Router();
router.get('/insights/:pokemonName', getPokemonInsights);
export default router;