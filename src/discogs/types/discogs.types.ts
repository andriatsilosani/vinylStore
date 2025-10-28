export interface DiscogsResult {
    id: number;
    title: string;
    cover_image?: string;
    genre?: string[];
    style?: string[];
    year?: number;
    country?: string;
    artist?: string;
}

export interface DiscogsResponse {
    results: DiscogsResult[];
}

export interface DiscogsSearchResponse {
    results: {
        id: number;
        title: string;
        cover_image?: string;
        year?: number;
        genre?: string[];
    }[];
}

export interface DiscogsDetailsResponse {
    title: string;
    notes?: string;
    artists?: { name: string }[];
    images?: { uri: string }[];
}
