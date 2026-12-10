"""Offline CPU-first Protocol RAG Engine.

Uses BM25 + code-mixed (Hinglish / Hindi / Telugu) medical term expansion
for sub-15ms CPU retrieval with minimal RAM footprint, plus an optional
local GGUF LLM synthesis hook when a pre-cached model is available.
"""

from __future__ import annotations

import json
import math
import os
import re
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional, Tuple


# Code-mixed (Hinglish / Telugu-transliterated / Hindi-transliterated) -> canonical protocol terms
CODE_MIXED_SYNONYMS: Dict[str, List[str]] = {
    "bukhar": ["fever", "temperature", "paracetamol"],
    "jwaram": ["fever", "temperature", "paracetamol"],
    "tap": ["fever"],
    "dast": ["diarrhoea", "diarrhea", "ors", "zinc"],
    "julab": ["diarrhoea", "ors"],
    "virechanalu": ["diarrhoea", "ors"],
    "ultiyan": ["vomiting"],
    "ulti": ["vomiting"],
    "garbhavati": ["pregnant", "pregnancy", "anc"],
    "garbha": ["pregnant", "pregnancy", "anc"],
    "pet": ["abdominal", "pregnancy"],
    "khoon": ["bleeding", "anaemia", "hb", "hemoglobin"],
    "rakta": ["bleeding", "anaemia"],
    "teeka": ["vaccine", "immunisation", "immunization"],
    "tika": ["vaccine", "immunisation"],
    "sui": ["vaccine", "injection"],
    "baccha": ["baby", "newborn", "infant", "child"],
    "shishu": ["newborn", "infant"],
    "pilla": ["baby", "child"],
    "doodh": ["breastfeeding", "feed"],
    "wajan": ["weight", "growth", "malnutrition"],
    "kuposhan": ["malnutrition", "underweight", "sam"],
    "kamzori": ["anaemia", "malnutrition"],
    "sujan": ["swelling", "oedema", "edema"],
    "chakkar": ["dizziness", "bp", "anaemia"],
    "sar": ["headache"],
    "dard": ["pain"],
    "saans": ["breathing", "respiratory"],
    "madhumeh": ["diabetes", "sugar"],
    "sugar": ["diabetes", "blood sugar", "rbs"],
    "bp": ["blood pressure", "hypertension"],
    "checkup": ["visit", "anc", "screening"],
    "kitni": ["how many", "schedule"],
    "kab": ["when", "schedule"],
}

_STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "in", "on", "at", "to", "for",
    "of", "and", "or", "with", "what", "how", "when", "which", "who", "do", "does",
    "can", "should", "i", "my", "me", "we", "hai", "kya", "mein", "ko", "ka", "ki",
    "ke", "se", "aur", "par", "nahi", "karna", "chahiye", "ela", "enti", "undi",
}


def tokenize(text: str) -> List[str]:
    """Tokenize and expand code-mixed terms into canonical protocol tokens."""
    raw_tokens = re.findall(r"[a-z0-9]+", (text or "").lower())
    expanded: List[str] = []
    for tok in raw_tokens:
        if tok in _STOPWORDS:
            continue
        expanded.append(tok)
        if tok in CODE_MIXED_SYNONYMS:
            for syn in CODE_MIXED_SYNONYMS[tok]:
                expanded.extend(syn.split())
    return expanded


@dataclass
class ProtocolChunk:
    doc_id: str
    title: str
    section: str
    page: int
    category: str
    keywords: List[str]
    content: str
    tokens: List[str]


@dataclass
class RetrievalHit:
    chunk: ProtocolChunk
    score: float


@dataclass
class RAGResponse:
    answer: str
    citations: List[Dict[str, object]]
    confidence: float
    out_of_scope: bool
    mode: str  # "extractive-cpu" or "local-llm"


class OfflineProtocolRAG:
    """Lightweight BM25 protocol retriever + grounded answer synthesizer."""

    def __init__(self, protocols_path: Optional[Path] = None):
        if protocols_path is None:
            protocols_path = Path(__file__).resolve().parent.parent / "protocols" / "protocols.json"
        self.protocols_path = Path(protocols_path)
        self.chunks: List[ProtocolChunk] = []
        self.idf: Dict[str, float] = {}
        self.avg_dl: float = 0.0
        self._llm = None
        self._load_corpus()
        self._maybe_load_local_llm()

    def _load_corpus(self) -> None:
        raw = json.loads(self.protocols_path.read_text(encoding="utf-8"))
        self.chunks = []
        doc_freq: Counter = Counter()
        total_len = 0

        for item in raw:
            combined = f"{item['title']} {item['section']} {' '.join(item.get('keywords', []))} {item['content']}"
            tokens = tokenize(combined)
            chunk = ProtocolChunk(
                doc_id=item["doc_id"],
                title=item["title"],
                section=item["section"],
                page=int(item.get("page", 1)),
                category=item.get("category", "general"),
                keywords=item.get("keywords", []),
                content=item["content"],
                tokens=tokens,
            )
            self.chunks.append(chunk)
            total_len += len(tokens)
            for t in set(tokens):
                doc_freq[t] += 1

        n_docs = max(len(self.chunks), 1)
        self.avg_dl = total_len / n_docs
        self.idf = {
            term: math.log((n_docs - df + 0.5) / (df + 0.5) + 1.0)
            for term, df in doc_freq.items()
        }

    def _maybe_load_local_llm(self) -> None:
        model_path = os.environ.get("SWASTHYA_LLM_PATH")
        if not model_path or not Path(model_path).exists():
            return
        try:
            from llama_cpp import Llama  # type: ignore
            self._llm = Llama(model_path=model_path, n_ctx=1024, n_threads=4, verbose=False)
        except Exception:
            self._llm = None

    def retrieve(self, query: str, top_k: int = 2) -> List[RetrievalHit]:
        q_tokens = tokenize(query)
        if not q_tokens or not self.chunks:
            return []

        k1 = 1.5
        b = 0.75
        hits: List[RetrievalHit] = []

        for chunk in self.chunks:
            tf_counts = Counter(chunk.tokens)
            dl = max(len(chunk.tokens), 1)
            score = 0.0
            for qt in q_tokens:
                if qt not in tf_counts:
                    continue
                tf = tf_counts[qt]
                idf = self.idf.get(qt, 0.5)
                denom = tf + k1 * (1.0 - b + b * (dl / max(self.avg_dl, 1.0)))
                score += idf * ((tf * (k1 + 1.0)) / denom)

            # Small boost for exact keyword match
            q_lower = query.lower()
            kw_matches = sum(1 for kw in chunk.keywords if kw.lower() in q_lower)
            score += kw_matches * 0.65

            if score > 0:
                hits.append(RetrievalHit(chunk=chunk, score=round(score, 4)))

        hits.sort(key=lambda h: h.score, reverse=True)
        return hits[:top_k]

    def answer(self, query: str) -> RAGResponse:
        hits = self.retrieve(query, top_k=2)
        if not hits or hits[0].score < 1.15:
            return RAGResponse(
                answer=(
                    "I could not find a verified match for this question in the offline ASHA/ANM "
                    "protocol corpus. Please consult your printed protocol handbook or contact the "
                    "PHC Medical Officer / Doctor for clinical guidance."
                ),
                citations=[],
                confidence=hits[0].score if hits else 0.0,
                out_of_scope=True,
                mode="extractive-cpu",
            )

        top = hits[0].chunk
        citations = [
            {"title": h.chunk.title, "section": h.chunk.section, "page": h.chunk.page}
            for h in hits
        ]

        if self._llm is not None:
            context = "\n".join(
                f"[{h.chunk.title} — {h.chunk.section}, p.{h.chunk.page}]: {h.chunk.content}"
                for h in hits
            )
            prompt = (
                "You are an offline assistant for ASHA/ANM health workers. Answer concisely using ONLY "
                "the protocol excerpts below and cite the section.\n\n"
                f"{context}\n\nQuestion: {query}\nAnswer:"
            )
            out = self._llm(prompt, max_tokens=180, temperature=0.1, stop=["Question:"])
            text = out["choices"][0]["text"].strip()
            return RAGResponse(
                answer=text,
                citations=citations,
                confidence=hits[0].score,
                out_of_scope=False,
                mode="local-llm",
            )

        # Deterministic extractive synthesis (zero hallucination, <5ms on CPU)
        answer_parts = [f"According to {top.title} ({top.section}, p.{top.page}):\n{top.content}"]
        if len(hits) > 1 and hits[1].score >= hits[0].score * 0.65:
            sec = hits[1].chunk
            answer_parts.append(f"\nRelated guidance ({sec.section}, p.{sec.page}):\n{sec.content}")

        return RAGResponse(
            answer="\n".join(answer_parts),
            citations=citations,
            confidence=hits[0].score,
            out_of_scope=False,
            mode="extractive-cpu",
        )
