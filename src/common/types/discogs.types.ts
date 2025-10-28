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
