export interface ApiStat {
    base_stat: number;
    stat: { name: string };
}
export interface ApiType {
    type: { name: string; url: string };
}
export interface ApiDamageRelation {
    name: string;
}
export interface DamageRelations {
    damage_relations: {
        double_damage_from: ApiDamageRelation[];
        half_damage_from: ApiDamageRelation[];
        no_damage_from: ApiDamageRelation[];
    }
}

export interface EvolutionChainEn {
    species: { name: string };
    evolves_to: EvolutionChainEn[];
}

export interface BaseStats {
    hp: number; attack: number; defense: number;
    specialAttack: number; specialDefense: number; speed: number; total: number;
}

export interface InsightsResponse {
    name: string;
    id: number;
    types: string[];
    baseStats: BaseStats;
    evolution: {
        evolutionStages: number;
        chainNames: string[];
        nextEvolutions: string[];
    };
    typeMatchups: {
        weakAgainst: string[];
        resistantTo: string[];
    };
}