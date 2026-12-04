"""Antarmuka web Streamlit (opsional jika menjalankan versi Python)."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import streamlit as st

from app.theme import CUSTOM_CSS
from engine import forward_chaining, load_knowledge_base


def main() -> None:
    st.set_page_config(
        page_title="Solusi Cabai — Hama & Penyakit Cabai",
        page_icon="🌶️",
        layout="wide",
    )
    st.markdown(CUSTOM_CSS, unsafe_allow_html=True)

    kb = load_knowledge_base()
    st.markdown(
        """
        <div class="cabai-hero">
          <h1 style="margin:0 0 0.4rem;">🌶️ Kenali Hama dan Penyakit, Panen Cabai Sehat</h1>
          <p style="margin:0;">Centang ciri-ciri yang terlihat pada tanaman cabai Anda, lalu tekan <strong>Diagnosa Sekarang</strong>.</p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    if "selected_symptoms" not in st.session_state:
        st.session_state.selected_symptoms = set()

    tabs = st.tabs([cat["label"] for cat in kb["categories"]])
    for tab, cat in zip(tabs, kb["categories"]):
        with tab:
            st.caption(cat["description"])
            cat_symptoms = [s for s in kb["symptoms"] if s["category"] == cat["id"]]
            for sym in cat_symptoms:
                checked = sym["id"] in st.session_state.selected_symptoms
                new_val = st.checkbox(
                    f"[{sym['id']}] {sym['name']} — {sym['description']}",
                    value=checked,
                    key=f"chk_{sym['id']}",
                )
                if new_val:
                    st.session_state.selected_symptoms.add(sym["id"])
                else:
                    st.session_state.selected_symptoms.discard(sym["id"])

    selected_list = sorted(st.session_state.selected_symptoms)
    st.info(f"Gejala terpilih ({len(selected_list)}): {', '.join(selected_list) if selected_list else 'Belum ada'}")

    col1, col2 = st.columns([2, 1])
    with col1:
        diagnose_clicked = st.button("Diagnosa Sekarang →", type="primary", use_container_width=True)
    with col2:
        if st.button("Diagnosa Ulang (Kosongkan)", use_container_width=True):
            st.session_state.selected_symptoms.clear()
            st.rerun()

    if diagnose_clicked:
        output = forward_chaining(selected_list, kb)
        if output["status"] == "kosong":
            st.error(output["message"])
            return

        for warn in output["warnings"]:
            st.warning(f"**{warn['title']}**: {warn['message']}")

        if output["results"]:
            st.success(output["message"])
            for res in output["results"]:
                card_cls = "is-hama" if res["type"] == "Hama" else ""
                st.markdown(
                    f"""
                    <div class="cabai-card {card_cls}">
                      <strong>{res['type']} • Aturan {res['rule_id']}</strong>
                      <h3 style="margin:0.3rem 0;">{res['conclusion']}</h3>
                      <p>{res['summary']}</p>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )
                st.markdown("**Alasan (Gejala Cocok):** " + ", ".join(
                    f"`{s['id']}` {s['name']}" for s in res["matched_symptoms"]
                ))
                st.markdown("**Saran Penanganan Aman:**")
                for idx, s in enumerate(res["suggestions"], start=1):
                    st.write(f"{idx}. {s}")
        else:
            st.warning(output["message"])

        if output["near_misses"]:
            st.subheader("Kemungkinan Lain (Perlu Dicek Lagi)")
            for nm in output["near_misses"]:
                cek = ", ".join(f"{s['id']} ({s['name']})" for s in nm["missing_symptoms"])
                st.write(f"- **{nm['conclusion']}** ({nm['match_percent']}% cocok) → Cek: {cek}")

        with st.expander("Lihat Jejak Penalaran Forward Chaining"):
            for step in output["trace"]:
                st.write(f"Iterasi {step['iteration']} — Working Memory: {', '.join(step['working_memory'])}")
                st.table(step["rules"])

        st.caption(f"Disclaimer Edukatif: {kb['metadata']['disclaimer']}")


if __name__ == "__main__":
    main()
