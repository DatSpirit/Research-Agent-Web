// Simple in-memory + localStorage cache for LLM responses

interface CacheEntry {
    content: string;
    provider: string;
    timestamp: number;
}

const CACHE_PREFIX = 'llm_cache_';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const MAX_CACHE_SIZE = 50; // Maximum number of cached items

// Simple hash function for cache keys
function hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
}

export function getCacheKey(prompt: string, systemPrompt: string): string {
    return CACHE_PREFIX + hashString(prompt + '|' + systemPrompt);
}

export function getFromCache(key: string): CacheEntry | null {
    try {
        const stored = localStorage.getItem(key);
        if (!stored) return null;

        const entry: CacheEntry = JSON.parse(stored);

        // Check if expired
        if (Date.now() - entry.timestamp > CACHE_TTL) {
            localStorage.removeItem(key);
            return null;
        }

        console.log('✅ Cache hit for key:', key.slice(0, 20) + '...');
        return entry;
    } catch (e) {
        console.warn('Cache read error:', e);
        return null;
    }
}

export function setToCache(key: string, content: string, provider: string): void {
    try {
        const entry: CacheEntry = {
            content,
            provider: provider + ' (cached)',
            timestamp: Date.now()
        };

        // Clean up old cache entries if too many
        cleanupCache();

        localStorage.setItem(key, JSON.stringify(entry));
        console.log('💾 Cached response for key:', key.slice(0, 20) + '...');
    } catch (e) {
        console.warn('Cache write error:', e);
    }
}

function cleanupCache(): void {
    const keys: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(CACHE_PREFIX)) {
            keys.push(key);
        }
    }

    // If over limit, remove oldest entries
    if (keys.length >= MAX_CACHE_SIZE) {
        const entries = keys.map(key => {
            const stored = localStorage.getItem(key);
            if (!stored) return null;
            try {
                const entry: CacheEntry = JSON.parse(stored);
                return { key, timestamp: entry.timestamp };
            } catch {
                return null;
            }
        }).filter(Boolean) as { key: string; timestamp: number }[];

        // Sort by timestamp (oldest first)
        entries.sort((a, b) => a.timestamp - b.timestamp);

        // Remove oldest 10 entries
        entries.slice(0, 10).forEach(entry => {
            localStorage.removeItem(entry.key);
        });

        console.log('🧹 Cleaned up old cache entries');
    }
}

export function clearAllCache(): void {
    const keys: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(CACHE_PREFIX)) {
            keys.push(key);
        }
    }

    keys.forEach(key => localStorage.removeItem(key));
    console.log('🗑️ Cleared all LLM cache');
}
