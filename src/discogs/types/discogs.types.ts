export interface DiscogsPagination {
    items: number;
    page: number;
    pages: number;
    per_page: number;
    urls: Record<string, any>;
}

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

export interface DiscogsSearchResponse {
    pagination: DiscogsPagination;
    results: DiscogsResult[];
}

export interface DiscogsDetailsResponse {
    title: string;
    notes?: string;
    artists?: { name: string }[];
    images?: { uri: string }[];
}
