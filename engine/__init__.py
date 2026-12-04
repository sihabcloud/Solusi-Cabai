"""Paket mesin inferensi dan pemuat basis pengetahuan sistem pakar cabai."""

from .kb_loader import KnowledgeBaseError, load_knowledge_base
from .inference_engine import forward_chaining

__all__ = ["KnowledgeBaseError", "load_knowledge_base", "forward_chaining"]
