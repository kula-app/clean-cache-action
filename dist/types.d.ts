export interface ActionCache {
    id: number;
    ref: string;
    key: string;
    version: string;
    last_accessed_at: string;
    created_at: string;
    size_in_bytes: number;
}
export interface ListCachesResponse {
    total_count: number;
    actions_caches: ActionCache[];
}
