"""Tema warna merah-hijau ramah lansia untuk aplikasi Streamlit."""

CUSTOM_CSS = """
<style>
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap');

  html, body, [class*="css"] {
    font-family: 'Poppins', sans-serif;
    font-size: 16px;
  }

  .stApp {
    background-color: #f5f7f2;
    color: #172116;
  }

  .cabai-hero {
    background: linear-gradient(135deg, #194d23 0%, #2a7037 100%);
    color: #ffffff;
    padding: 1.6rem;
    border-radius: 24px;
    border-bottom: 6px solid #dc2626;
    margin-bottom: 1.2rem;
  }

  .cabai-card {
    background: #ffffff;
    border: 2px solid #d6e2d0;
    border-top: 6px solid #c82333;
    border-radius: 22px;
    padding: 1.2rem;
    margin-bottom: 1rem;
  }

  .cabai-card.is-hama {
    border-top-color: #1e5a2a;
  }

  div.stButton > button[kind="primary"] {
    background: linear-gradient(180deg, #dc2626 0%, #b91c1c 100%);
    border: none;
    border-radius: 999px;
    min-height: 48px;
    font-weight: 700;
  }
</style>
"""
