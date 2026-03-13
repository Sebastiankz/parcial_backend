import { EvolutionChainEn } from "../interfaces/PokeInterfaces";

//obtiene los nombres de la cadena evolutiva a partir del link de la api
export const getChainNames = (link: EvolutionChainEn): string[] => {
    return [link.species.name, ...link.evolves_to.flatMap(getChainNames)];
}
export const getEvolutionStages=(link: EvolutionChainEn):number => {
    if (link.evolves_to.length === 0) return 1;
    const child = link.evolves_to.map(getEvolutionStages); 
    return 1 + Math.max(...child);
}
export const getNextEvolutions = (link: EvolutionChainEn, targetName: string): string[] => {
    if (link.species.name === targetName) {
        return link.evolves_to.map(e => e.species.name);
    }
    return link.evolves_to.flatMap(e => getNextEvolutions(e, targetName));
};
//duplicados y orden
export const uniqueSorted = (arr: string[]): string[] => {
    return Array.from(new Set(arr)).sort();
};