import { Request, Response } from 'express';
import { 
    ApiType, ApiStat, DamageRelations, EvolutionChainEn, BaseStats, InsightsResponse 
} from '../interfaces/PokeInterfaces';
import { 
    getChainNames, getEvolutionStages, getNextEvolutions, uniqueSorted 
} from '../utils/PokeUtils';

export const getPokemonInsights = async (req: Request, res: Response): Promise<void> => {
    const { pokemonName } = req.params;

    if (!pokemonName) {
        res.status(400).json({ error: "falta el nombre del Pokemon" });
        return;
    }

    try {
        const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
        if (pokemonRes.status === 404) {
            res.status(404).json({ error: "pokemon no encontrado" });
            return;
        }
        if (!pokemonRes.ok) throw new Error("Failed to fetch pokemon data");

        const pokemonData = await pokemonRes.json() as {
            id: number; name: string; types: ApiType[]; stats: ApiStat[]; species: { url: string };
        };

        const typeNames = pokemonData.types.map(t => t.type.name).sort();
        const getStat = (name: string) => pokemonData.stats.find(s => s.stat.name === name)?.base_stat || 0;

        const baseStats: BaseStats = {
            hp: getStat("hp"),
            attack: getStat("attack"),
            defense: getStat("defense"),
            specialAttack: getStat("special-attack"),
            specialDefense: getStat("special-defense"),
            speed: getStat("speed"),
            total: pokemonData.stats.reduce((acc, current) => acc + current.base_stat, 0)
        };

        const speciesRest = await fetch(pokemonData.species.url);
        if (!speciesRest.ok) throw new Error("Failed to fetch species data");
        const speciesData = await speciesRest.json() as { evolution_chain: { url: string } };

        const evolutionRes = await fetch(speciesData.evolution_chain.url);
        if (!evolutionRes.ok) throw new Error("Failed to fetch evolution chain data");
        const evolutionData = await evolutionRes.json() as { chain: EvolutionChainEn };

        const typePromises = pokemonData.types.map(t => fetch(t.type.url).then(r => r.json() as Promise<DamageRelations>));
        const typesData = await Promise.all(typePromises);

        const weakAgainst = typesData.flatMap(t => t.damage_relations.double_damage_from.map(d => d.name));
        const resistant = typesData.flatMap(t => [
            ...t.damage_relations.half_damage_from.map(d => d.name), 
            ...t.damage_relations.no_damage_from.map(d => d.name)
        ]);

        const response: InsightsResponse = {
            name: pokemonData.name,
            id: pokemonData.id,
            types: typeNames,
            baseStats: baseStats,
            evolution: {
                evolutionStages: getEvolutionStages(evolutionData.chain),
                chainNames: getChainNames(evolutionData.chain),
                nextEvolutions: getNextEvolutions(evolutionData.chain, pokemonData.name)
            },
            typeMatchups: {
                weakAgainst: uniqueSorted(weakAgainst),
                resistantTo: uniqueSorted(resistant.filter(type => !weakAgainst.includes(type)))
            }
        };
        res.status(200).json(response);
    } catch (error) {
        console.error("Error fetching pokemon insights:", error);
        res.status(502).json({ error: "fallo en la solicitud" });
    }
};