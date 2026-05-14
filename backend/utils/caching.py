"""
NBDS Caching Utility Module
In-memory result cache keyed by file_hash + module_used to avoid recomputation.
"""
#backend\utils\caching.py


import time
from threading import Lock

# Thread-safe in-memory cache
_cache = {}
_cache_lock = Lock()

# Maximum cache entries to prevent memory bloat
MAX_CACHE_ENTRIES = 200


def get_cache_key(file_hash: str, module_used: str) -> str:
    """Generate a composite cache key from file hash and module identifier."""
    return f"{file_hash}::{module_used}"


def get_cached_result(file_hash: str, module_used: str) -> dict | None:
    """
    Retrieve a cached result if available.
    
    Returns:
        The cached result dict or None if not found.
    """
    key = get_cache_key(file_hash, module_used)
    with _cache_lock:
        entry = _cache.get(key)
    
    if entry:
        return {
            "result": entry["result"],
            "processing_time_ms": entry["processing_time_ms"],
            "module_used": entry["module_used"],
            "cached": True,
        }
    return None


def store_cached_result(file_hash: str, module_used: str, result: dict, processing_time_ms: float):
    """
    Store a computation result in the cache.
    
    Args:
        file_hash: SHA-256 hash of the input file.
        module_used: Identifier of the processing module (e.g., 'neuro_service', 'audio_analyzer').
        result: The computation result dict.
        processing_time_ms: Time taken to compute the result in milliseconds.
    """
    key = get_cache_key(file_hash, module_used)
    
    with _cache_lock:
        # Evict oldest entries if cache is full
        if len(_cache) >= MAX_CACHE_ENTRIES:
            oldest_key = min(_cache, key=lambda k: _cache[k]["timestamp"])
            del _cache[oldest_key]
        
        _cache[key] = {
            "file_hash": file_hash,
            "module_used": module_used,
            "result": result,
            "processing_time_ms": processing_time_ms,
            "timestamp": time.time(),
        }


def clear_cache():
    """Clear the entire result cache."""
    with _cache_lock:
        _cache.clear()


def get_cache_stats() -> dict:
    """Return current cache statistics."""
    with _cache_lock:
        return {
            "total_entries": len(_cache),
            "max_entries": MAX_CACHE_ENTRIES,
        }
