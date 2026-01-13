"""
Alternative data ingestion pipeline with clearer responsibilities.

This module keeps feature parity with the legacy implementation in
`data_ingestion.py` while exposing smaller, testable units:
    * DocumentExtractor   -> handles all file I/O and text cleanup.
    * SemanticChunker     -> splits content into structured or semantic chunks.
    * DataIngestionPipeline -> orchestrates ingestion over directories/files.

The goal is to offer a more maintainable entry point without touching the
existing module until the team is ready to migrate.
"""

from __future__ import annotations

import os
import re
import hashlib
from dataclasses import dataclass, asdict
from typing import Callable, Dict, Iterable, List, Optional, Sequence

import fitz  # PyMuPDF
import pandas as pd


try:
    import chardet  # type: ignore
except ImportError:  # pragma: no cover - dependency should exist in backend env
    chardet = None


# --------------------------------------------------------------------------- #
# Utility helpers
# --------------------------------------------------------------------------- #


def calculate_content_hash(text: str) -> str:
    """Stable content hashing used to detect duplicated chunks."""
    return hashlib.md5(text.encode("utf-8")).hexdigest()


def detect_language(text: str) -> str:
    """Very light heuristic for distinguishing Spanish vs. English."""
    spanish_tokens = {
        "el", "la", "de", "que", "y", "en", "un", "es", "se", "no", "te",
        "lo", "le", "da", "su", "por", "son", "con", "para", "del", "las",
        "una", "más", "este", "esta", "como", "pero", "sus", "fue", "ser",
        "muy", "todo", "era", "año", "dos", "mismo", "hace", "tiempo",
        "país", "póliza", "seguro", "cobertura", "artículo"
    }
    text_lower = text.lower()
    hits = sum(1 for token in spanish_tokens if token in text_lower)
    return "es" if hits > 5 else "en"


def normalize_whitespace(text: str) -> str:
    """Collapse repeated whitespace and trim ends."""
    return re.sub(r"\s+", " ", text.strip())


def split_long_chunk(text: str, max_size: int, overlap: int) -> List[str]:
    """
    Split a long chunk into smaller overlapping pieces while attempting to
    respect sentence boundaries.
    """
    if len(text) <= max_size:
        return [text]

    chunks: List[str] = []
    start = 0

    while start < len(text):
        end = start + max_size
        if end >= len(text):
            chunks.append(text[start:])
            break

        candidate = text[start:end]
        last_sentence_end = max(candidate.rfind("."), candidate.rfind("!"), candidate.rfind("?"))
        if last_sentence_end > max_size // 2:
            end = start + last_sentence_end + 1

        chunks.append(text[start:end])
        start = end - overlap if overlap > 0 else end

    return chunks


def extract_chunk_title(text: str, chunk_num: int) -> str:
    """
    Derive a short human-readable title from the start of a chunk.
    Mirrors the logic used by the legacy pipeline.
    """
    title_patterns = [
        r"^([A-ZÁÉÍÓÚÑ][^.\n]{10,80})",
        r"^([^.\n]{10,100})",
        r"([^:]{5,80}):",
        r"\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b",
    ]

    for pattern in title_patterns:
        match = re.search(pattern, text.strip())
        if not match:
            continue

        title = match.group(1).strip()
        title = re.sub(r"^[:.\-\s]+", "", title)
        title = re.sub(r"[:.\-\s]+$", "", title)
        if 10 <= len(title) <= 100:
            return title

    words = text.strip().split()[:8]
    if words:
        candidate = " ".join(words)
        return candidate[:77] + "..." if len(candidate) > 80 else candidate

    return f"Section {chunk_num}"


# --------------------------------------------------------------------------- #
# Domain objects
# --------------------------------------------------------------------------- #


@dataclass
class Chunk:
    file_name: str
    article_number: str
    article_title: str
    article_content: str
    chunk_type: str
    language: str
    content_hash: str
    parent_hash: str
    chunk_index: int

    def as_dict(self) -> Dict[str, str]:
        return asdict(self)


# --------------------------------------------------------------------------- #
# Document loading
# --------------------------------------------------------------------------- #


class DocumentExtractor:
    """
    Handles format-specific extraction so the rest of the pipeline only deals
    with plain text.
    """

    def __init__(self) -> None:
        self._handlers: Dict[str, Callable[[str], str]] = {
            ".pdf": self._extract_pdf,
            ".txt": self._extract_txt,
            ".docx": self._extract_docx,
        }

    @property
    def supported_extensions(self) -> Sequence[str]:
        return tuple(self._handlers.keys())

    # Public API ------------------------------------------------------------ #

    def extract(self, path: str) -> str:
        extension = os.path.splitext(path.lower())[1]
        handler = self._handlers.get(extension)
        if not handler:
            return ""
        try:
            return handler(path)
        except Exception as exc:  # pragma: no cover - defensive print
            print(f"[extractor] Failed to read {os.path.basename(path)}: {exc}")
            return ""

    # Internal handlers ---------------------------------------------------- #

    def _extract_pdf(self, path: str) -> str:
        doc = fitz.open(path)
        try:
            text_parts: List[str] = []
            for page in doc:
                content = page.get_text()
                if content:
                    cleaned = normalize_whitespace(content)
                    if cleaned:
                        text_parts.append(cleaned)
            return "\n\n".join(text_parts).strip()
        finally:
            doc.close()

    def _extract_txt(self, path: str) -> str:
        if chardet:
            with open(path, "rb") as fh:
                raw = fh.read()
                encoding = chardet.detect(raw).get("encoding", "utf-8")
        else:  # pragma: no cover - fallback path
            encoding = "utf-8"

        with open(path, "r", encoding=encoding, errors="ignore") as fh:
            return fh.read().strip()

    def _extract_docx(self, path: str) -> str:
        try:
            import docx  # type: ignore
        except ImportError as exc:  # pragma: no cover - optional dependency
            raise ImportError("python-docx is required for DOCX ingestion") from exc

        document = docx.Document(path)
        text_parts: List[str] = []

        for paragraph in document.paragraphs:
            if paragraph.text.strip():
                text_parts.append(paragraph.text.strip())

        for table in document.tables:
            for row in table.rows:
                for cell in row.cells:
                    cell_text = cell.text.strip()
                    if cell_text:
                        text_parts.append(cell_text)

        return "\n\n".join(text_parts).strip()


# --------------------------------------------------------------------------- #
# Chunking logic
# --------------------------------------------------------------------------- #


class SemanticChunker:
    """
    Mirrors the legacy two-stage chunking strategy while keeping the code
    modular. Heavily formatted documents benefit from the article strategy;
    everything else falls back to semantic paragraph/sentence grouping.
    """

    ARTICLE_PATTERNS: Sequence[str] = (
        r"(?i)(?:artículo|articulo|article)\s*(?:n°?\s*)?\d+",
        r"(?i)(?:sección|seccion|section)\s*(?:n°?\s*)?\d+",
        r"(?i)(?:capítulo|capitulo|chapter)\s*(?:n°?\s*)?\d+",
        r"(?i)(?:cláusula|clausula|clause)\s*(?:n°?\s*)?\d+",
    )

    ARTICLE_NUMBER_PATTERN = re.compile(
        r"(?i)(?:artículo|articulo|article|sección|seccion|section|capítulo|capitulo|chapter|cláusula|clausula|clause)\s*(?:n°?\s*)?(\d+)"
    )

    ARTICLE_TITLE_PATTERNS: Sequence[str] = (
        r"(?i)(?:artículo|articulo|article)\s*(?:n°?\s*)?\d+\s*[:.]?\s*([^.\n]{5,100})",
        r"(?i)(?:sección|seccion|section)\s*(?:n°?\s*)?\d+\s*[:.]?\s*([^.\n]{5,100})",
        r"(?i)(?:capítulo|capitulo|chapter)\s*(?:n°?\s*)?\d+\s*[:.]?\s*([^.\n]{5,100})",
        r"(?i)(?:cláusula|clausula|clause)\s*(?:n°?\s*)?\d+\s*[:.]?\s*([^.\n]{5,100})",
        r"^([^.\n]{10,100})",
    )

    def __init__(self, chunk_size: int = 2000, overlap: int = 200) -> None:
        self.chunk_size = chunk_size
        self.overlap = overlap

    # Public API ------------------------------------------------------------ #

    def chunk(self, text: str, filename: str) -> List[Chunk]:
        cleaned = normalize_whitespace(text)
        if not cleaned or len(cleaned) < 20:
            return []

        base_name = os.path.basename(filename)

        if len(cleaned) <= self.chunk_size // 3:
            return [self._single_chunk(cleaned, base_name)]

        language = detect_language(cleaned)
        parent_hash = calculate_content_hash(cleaned)

        structured = self._structured_chunks(cleaned, base_name, language, parent_hash)
        if structured:
            return self._with_indexes(structured)

        semantic = self._semantic_chunks(cleaned, base_name, language, parent_hash)
        return self._with_indexes(semantic)

    # Structured chunking --------------------------------------------------- #

    def _structured_chunks(
        self,
        text: str,
        file_name: str,
        language: str,
        parent_hash: str,
    ) -> List[Chunk]:
        for pattern in self.ARTICLE_PATTERNS:
            matches = list(re.finditer(pattern, text))
            if len(matches) <= 2:
                continue

            splits = self._build_article_splits(text, matches)
            if len(splits) < 3 or any(len(s) <= 50 for s in splits):
                continue

            chunks: List[Chunk] = []
            for index, section in enumerate(splits, 1):
                section = section.strip()
                if len(section) < 20:
                    continue

                article_number = self._extract_article_number(section, default=str(index))
                title = self._extract_article_title(section, article_number)

                if len(section) > self.chunk_size * 2:
                    for part_idx, sub in enumerate(split_long_chunk(section, self.chunk_size, self.overlap), 1):
                        if not sub.strip():
                            continue
                        chunks.append(self._chunk_from_text(
                            file_name=file_name,
                            article_number=f"{article_number}.{part_idx}",
                            title=f"{title} (Part {part_idx})",
                            content=sub,
                            chunk_type="article_part",
                            language=language,
                            parent_hash=parent_hash,
                        ))
                else:
                    chunks.append(self._chunk_from_text(
                        file_name=file_name,
                        article_number=article_number,
                        title=title,
                        content=section,
                        chunk_type="article",
                        language=language,
                        parent_hash=parent_hash,
                    ))

            if len(chunks) >= 2:
                return chunks

        return []

    def _build_article_splits(self, text: str, matches: Sequence[re.Match]) -> List[str]:
        splits: List[str] = []
        cursor = 0

        for idx, match in enumerate(matches):
            if match.start() > cursor:
                prefix = text[cursor:match.start()].strip()
                if prefix and len(prefix) > 50:
                    splits.append(prefix)

            next_start = matches[idx + 1].start() if idx < len(matches) - 1 else len(text)
            section = text[match.start():next_start].strip()
            if section and len(section) > 50:
                splits.append(section)

            cursor = next_start

        return splits

    def _extract_article_number(self, text: str, default: str) -> str:
        match = self.ARTICLE_NUMBER_PATTERN.search(text)
        return match.group(1) if match else default

    def _extract_article_title(self, text: str, article_number: str) -> str:
        for pattern in self.ARTICLE_TITLE_PATTERNS:
            match = re.search(pattern, text)
            if not match:
                continue
            candidate = match.group(1).strip()
            candidate = re.sub(r"^[:.\-\s]+", "", candidate)
            candidate = re.sub(r"[:.\-\s]+$", "", candidate)
            if candidate and len(candidate) >= 3:
                return candidate
        return f"Article {article_number}"

    # Semantic chunking ----------------------------------------------------- #

    def _semantic_chunks(
        self,
        text: str,
        file_name: str,
        language: str,
        parent_hash: str,
    ) -> List[Chunk]:
        paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
        if len(paragraphs) <= 1:
            sentences = [s.strip() for s in re.split(r"[.!?]+", text) if s.strip()]
            paragraphs = sentences or [text]

        chunks: List[Chunk] = []
        current = ""
        chunk_id = 1

        for paragraph in paragraphs:
            next_length = len(current) + len(paragraph) + 1
            if next_length > self.chunk_size and len(current) > self.chunk_size // 2:
                title = extract_chunk_title(current, chunk_id)
                chunks.append(self._chunk_from_text(
                    file_name=file_name,
                    article_number=str(chunk_id),
                    title=title,
                    content=current.strip(),
                    chunk_type="semantic_chunk",
                    language=language,
                    parent_hash=parent_hash,
                ))

                if self.overlap > 0 and len(current) > self.overlap:
                    current = current[-self.overlap:] + " " + paragraph
                else:
                    current = paragraph
                chunk_id += 1
            else:
                current = f"{current} {paragraph}".strip() if current else paragraph

        if current.strip():
            title = extract_chunk_title(current, chunk_id)
            chunks.append(self._chunk_from_text(
                file_name=file_name,
                article_number=str(chunk_id),
                title=title,
                content=current.strip(),
                chunk_type="semantic_chunk",
                language=language,
                parent_hash=parent_hash,
            ))

        return chunks

    # Helpers ---------------------------------------------------------------- #

    def _single_chunk(self, text: str, file_name: str) -> Chunk:
        content_hash = calculate_content_hash(text)
        language = detect_language(text)
        return Chunk(
            file_name=file_name,
            article_number="1",
            article_title=f"Document: {file_name}",
            article_content=text,
            chunk_type="single_document",
            language=language,
            content_hash=content_hash,
            parent_hash=content_hash,
            chunk_index=0,
        )

    def _chunk_from_text(
        self,
        *,
        file_name: str,
        article_number: str,
        title: str,
        content: str,
        chunk_type: str,
        language: str,
        parent_hash: str,
    ) -> Chunk:
        return Chunk(
            file_name=file_name,
            article_number=article_number,
            article_title=title,
            article_content=content,
            chunk_type=chunk_type,
            language=language,
            content_hash=calculate_content_hash(content),
            parent_hash=parent_hash,
            chunk_index=-1,  # filled later via _with_indexes
        )

    def _with_indexes(self, chunks: Iterable[Chunk]) -> List[Chunk]:
        indexed: List[Chunk] = []
        for idx, chunk in enumerate(chunks):
            chunk.chunk_index = idx
            indexed.append(chunk)
        return indexed


# --------------------------------------------------------------------------- #
# Pipeline orchestration
# --------------------------------------------------------------------------- #


class DataIngestionPipeline:
    """
    High-level façade combining extraction + chunking. Returns plain pandas
    DataFrames so existing call sites can adopt it without friction.
    """

    def __init__(
        self,
        *,
        extractor: Optional[DocumentExtractor] = None,
        chunker: Optional[SemanticChunker] = None,
        verbose: bool = False,
    ) -> None:
        self.extractor = extractor or DocumentExtractor()
        self.chunker = chunker or SemanticChunker()
        self.verbose = verbose

    def ingest_file(self, path: str) -> List[Chunk]:
        text = self.extractor.extract(path)
        if not text:
            if self.verbose:
                print(f"[pipeline] No extractable text found for {os.path.basename(path)}")
            return []
        chunks = self.chunker.chunk(text, path)
        if self.verbose:
            print(f"[pipeline] {os.path.basename(path)} -> {len(chunks)} chunk(s)")
        return chunks

    def ingest_directory(
        self,
        directory: str,
        allowed_extensions: Optional[Sequence[str]] = None,
    ) -> pd.DataFrame:
        if not os.path.isdir(directory):
            raise FileNotFoundError(f"Directory not found: {directory}")

        extensions = tuple(allowed_extensions or self.extractor.supported_extensions)
        rows: List[Dict[str, str]] = []

        for file_name in sorted(os.listdir(directory)):
            ext = os.path.splitext(file_name.lower())[1]
            if ext not in extensions:
                continue

            path = os.path.join(directory, file_name)
            for chunk in self.ingest_file(path):
                rows.append(chunk.as_dict())

        return pd.DataFrame(rows)


__all__ = [
    "Chunk",
    "DocumentExtractor",
    "SemanticChunker",
    "DataIngestionPipeline",
    "calculate_content_hash",
    "detect_language",
    "extract_chunk_title",
    "split_long_chunk",
]
