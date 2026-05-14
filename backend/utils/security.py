"""
NBDS Security Utility Module
File validation, MIME type checking, extension whitelisting, and size enforcement.
"""
#backend\utils\security.py


import hashlib
import magic
import os

# Extension Whitelist per media type
ALLOWED_EXTENSIONS = {
    "audio": {".wav", ".mp3", ".flac", ".ogg", ".m4a"},
    "image": {".jpg", ".jpeg", ".png", ".bmp", ".gif", ".tiff"},
    "video": {".mp4", ".avi", ".mkv", ".mov", ".webm"},
    "log":   {".json", ".log", ".txt", ".csv"},
    "bio":   {".fasta", ".fa", ".fna", ".ffn"},
    "neuro": {".csv", ".edf", ".bdf"},
}

# File Size Limits (bytes)
SIZE_LIMITS = {
    "audio": 10 * 1024 * 1024,   # 10 MB
    "image": 5  * 1024 * 1024,   # 5 MB
    "video": 50 * 1024 * 1024,   # 50 MB
    "log":   5  * 1024 * 1024,   # 5 MB
    "bio":   5  * 1024 * 1024,   # 5 MB
    "neuro": 10 * 1024 * 1024,   # 10 MB
}

# MIME type whitelist
ALLOWED_MIMES = {
    "audio": {"audio/wav", "audio/mpeg", "audio/flac", "audio/ogg", "audio/x-wav", "audio/mp4"},
    "image": {"image/jpeg", "image/png", "image/bmp", "image/gif", "image/tiff"},
    "video": {"video/mp4", "video/x-msvideo", "video/x-matroska", "video/quicktime", "video/webm"},
    "log":   {"application/json", "text/plain", "text/csv", "application/octet-stream"},
    "bio":   {"text/plain", "application/octet-stream"},
    "neuro": {"text/csv", "text/plain", "application/octet-stream"},
}


class FileValidationError(Exception):
    """Raised when a file fails security validation."""
    pass


def compute_file_hash(file_bytes: bytes) -> str:
    """Compute SHA-256 hash of file contents for caching and integrity verification."""
    return hashlib.sha256(file_bytes).hexdigest()


def validate_file(file_bytes: bytes, filename: str, file_type: str) -> dict:
    """
    Validates an uploaded file against security policies.
    
    Args:
        file_bytes: Raw file content bytes.
        filename: Original filename.
        file_type: Category key ('audio', 'image', 'video', 'log', 'bio', 'neuro').
    
    Returns:
        dict with file_hash, file_size, mime_type, and extension.
    
    Raises:
        FileValidationError on any validation failure.
    """
    # 1. Extension Check
    ext = os.path.splitext(filename)[1].lower()
    allowed_exts = ALLOWED_EXTENSIONS.get(file_type, set())
    if ext not in allowed_exts:
        raise FileValidationError(
            f"Invalid file extension '{ext}' for type '{file_type}'. "
            f"Allowed: {', '.join(sorted(allowed_exts))}"
        )

    # 2. File Size Check
    file_size = len(file_bytes)
    max_size = SIZE_LIMITS.get(file_type, 10 * 1024 * 1024)
    if file_size > max_size:
        raise FileValidationError(
            f"File size ({file_size / (1024*1024):.2f} MB) exceeds limit "
            f"({max_size / (1024*1024):.0f} MB) for type '{file_type}'."
        )

    # 3. MIME Type Check (using python-magic)
    try:
        detected_mime = magic.from_buffer(file_bytes[:2048], mime=True)
    except Exception:
        detected_mime = "application/octet-stream"
    
    allowed_mimes = ALLOWED_MIMES.get(file_type, set())
    if detected_mime not in allowed_mimes:
        raise FileValidationError(
            f"Invalid MIME type '{detected_mime}' for type '{file_type}'. "
            f"Allowed: {', '.join(sorted(allowed_mimes))}"
        )

    # 4. Compute Hash
    file_hash = compute_file_hash(file_bytes)

    return {
        "file_hash": file_hash,
        "file_size": file_size,
        "file_size_mb": round(file_size / (1024 * 1024), 3),
        "mime_type": detected_mime,
        "extension": ext,
    }
