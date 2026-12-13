"""Idempotent seeder for StoikioLab 3D/MR (12 scenarios) and 4 LKS Digital worksheets."""
import asyncio
from pathlib import Path
from typing import Optional, Tuple

from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.modules.assessment.models import (
    EvaluationMetric,
    Question,
    QuestionType,
    Quiz,
)
from app.modules.classes.models import GradeLevel
from app.modules.content.models import (
    Material,
    Module,
    VirtualLab,
    VirtualLabStatus,
    Worksheet,
)

TEMPLATE_PATH = Path(__file__).resolve().parent / "templates" / "stoikiolab_mr.html"

STOIKIOLAB_MODULE_TITLE = "Stoikiometri Fase F (Multi-Representasi)"
STOIKIOLAB_MATERIAL_TITLE = "StoikioLab 3D/MR: 4 Modul & 12 Skenario Stoikiometri"

STOIKIOLAB_GUIDE_HTML = """
<h3>Panduan StoikioLab 3D/MR (Multi-Representasi)</h3>
<p>Eksplorasi 4 modul dan 12 skenario stoikiometri melalui 3 panel tersinkronisasi: <strong>Makroskopik</strong> (alat &amp; pengamatan lab), <strong>Submikroskopik</strong> (animasi partikel CPK), dan <strong>Simbolik</strong> (persamaan reaksi, slider variabel, tabel, dan grafik).</p>
<h4>Ringkasan Rumus Cepat</h4>
<ul>
  <li><strong>Lavoisier:</strong> &Sigma;m<sub>reaktan</sub> = &Sigma;m<sub>produk</sub> (sistem tertutup).</li>
  <li><strong>Proust:</strong> Perbandingan massa unsur penyusun senyawa selalu tetap (mis. Fe:S = 7:4).</li>
  <li><strong>Dalton:</strong> Jika massa unsur A tetap, rasio massa unsur B berupa bilangan bulat sederhana.</li>
  <li><strong>Gay-Lussac &amp; Avogadro:</strong> Pada P, T sama &rarr; V<sub>1</sub>/V<sub>2</sub> = n<sub>1</sub>/n<sub>2</sub> = Koef<sub>1</sub>/Koef<sub>2</sub>.</li>
  <li><strong>Konsep Mol:</strong> n = m/M<sub>r</sub>; N = n &times; 6,02&times;10<sup>23</sup>; V<sub>STP</sub> = n &times; 22,4 L/mol; P&middot;V = n&middot;R&middot;T; M = n/V(L).</li>
  <li><strong>Kadar Zat:</strong> % Massa = (m<sub>zat</sub>/m<sub>campuran</sub>)&times;100%; % Unsur = [(x&middot;A<sub>r</sub>)/M<sub>r</sub>]&times;100%.</li>
  <li><strong>Hidrat &amp; Pembatas:</strong> x = n(H<sub>2</sub>O)/n(garam anhidrat); Pereaksi pembatas = n<sub>awal</sub>/koefisien terkecil.</li>
</ul>
""".strip()

STOIKIOLAB_CONFIG = {
    "lab_type": "stoikiolab_mr",
    "lab_title": "StoikioLab 3D/MR — Virtual Lab Kimia Multi-Representasi (12 Skenario)",
    "modules": [
        {
            "id": 1,
            "title": "Hukum Dasar Kimia",
            "badge": "Modul 1 • 4 Skenario",
            "scenarios": [
                {"id": "lavoisier", "label": "1. Lavoisier (PbI₂)"},
                {"id": "proust", "label": "2. Proust (Fe + S)"},
                {"id": "dalton", "label": "3. Dalton (CO vs CO₂)"},
                {"id": "gaylussac", "label": "4. Gay-Lussac & Avogadro"},
            ],
        },
        {
            "id": 2,
            "title": "Konsep Mol & Gas/Larutan",
            "badge": "Modul 2 • 3 Skenario",
            "scenarios": [
                {"id": "mol", "label": "5. Ar, Mr & Konsep Mol"},
                {"id": "gas", "label": "6. Volume STP & Non-STP"},
                {"id": "molaritas", "label": "7. Molaritas (CuSO₄)"},
            ],
        },
        {
            "id": 3,
            "title": "Kadar Zat",
            "badge": "Modul 3 • 2 Skenario",
            "scenarios": [
                {"id": "kadar", "label": "8. % Massa, % Vol & ppm"},
                {"id": "kadar_unsur", "label": "9. Kadar Unsur Senyawa"},
            ],
        },
        {
            "id": 4,
            "title": "Rumus, Hidrat & Reaksi",
            "badge": "Modul 4 • 3 Skenario",
            "scenarios": [
                {"id": "re_rm", "label": "10. Rumus Empiris & Molekul"},
                {"id": "hidrat", "label": "11. Senyawa Hidrat"},
                {"id": "pembatas", "label": "12. Reaksi & Pereaksi Pembatas"},
            ],
        },
    ],
}

DEFAULT_WORKSHEETS = [
    {
        "title": "Kegiatan 1 • Hukum Perbandingan Tetap (Proust: Fe + S → FeS)",
        "module_number": 1,
        "order_index": 1,
        "scenario_refs": [{"module": 1, "scenario": "proust", "label": "Buka Skenario di Virtual Lab"}],
        "prompt_html": "Pada perbandingan massa tetap Fe : S = <strong>7 : 4</strong>, jika kamu mereaksikan <strong>14 g Fe</strong> dan <strong>10 g S</strong> di Virtual Lab, isilah hasil pengamatanmu:",
        "fields_schema": [
            {"key": "lks1_fes", "label": "Massa FeS terbentuk (g)", "type": "number", "step": "1", "expected": 22, "tolerance": 0.1},
            {"key": "lks1_sisa", "label": "Massa S tersisa (g)", "type": "number", "step": "1", "expected": 2, "tolerance": 0.1},
        ],
    },
    {
        "title": "Kegiatan 2 • Volume Molar STP & Gas Ideal (PV = nRT)",
        "module_number": 2,
        "order_index": 2,
        "scenario_refs": [{"module": 2, "scenario": "gas", "label": "Buka Skenario di Virtual Lab"}],
        "prompt_html": "Atur <strong>n = 0,5 mol</strong> pada Virtual Lab Gas. Catat volume pada kondisi <strong>STP (0°C, 1 atm)</strong>, lalu ubah ke <strong>27°C (300 K) dan 2 atm</strong>:",
        "fields_schema": [
            {"key": "lks2_stp", "label": "Volume pada STP (L)", "type": "number", "step": "0.1", "expected": 11.2, "tolerance": 0.15},
            {"key": "lks2_non", "label": "Volume pada 27°C, 2 atm (L)", "type": "number", "step": "0.01", "expected": 6.15, "tolerance": 0.1},
        ],
    },
    {
        "title": "Kegiatan 3 • Kadar Zat (% Massa) & Kadar Unsur Urea",
        "module_number": 3,
        "order_index": 3,
        "scenario_refs": [{"module": 3, "scenario": "kadar", "label": "Buka Skenario di Virtual Lab"}],
        "prompt_html": "Uji di Virtual Lab Kadar Zat: (a) <strong>20 g NaCl + 80 g air</strong> menghasilkan % massa berapa? (b) Pada skenario Kadar Unsur, berapa % unsur <strong>N</strong> dalam Urea CO(NH<sub>2</sub>)<sub>2</sub> (bulatkan 1 desimal)?",
        "fields_schema": [
            {"key": "lks3_pm", "label": "% Massa NaCl (%)", "type": "number", "step": "0.1", "expected": 20, "tolerance": 0.2},
            {"key": "lks3_un", "label": "% Unsur N dalam Urea (%)", "type": "number", "step": "0.1", "expected": 46.7, "tolerance": 0.3},
        ],
    },
    {
        "title": "Kegiatan 4 • Senyawa Hidrat & Tabel MRS Pereaksi Pembatas",
        "module_number": 4,
        "order_index": 4,
        "scenario_refs": [
            {"module": 4, "scenario": "hidrat", "label": "Buka Hidrat"},
            {"module": 4, "scenario": "pembatas", "label": "Buka Pembatas"},
        ],
        "prompt_html": "1) Pemanasan 24,95 g CuSO<sub>4</sub>&middot;xH<sub>2</sub>O menyisakan 15,95 g CuSO<sub>4</sub>. Berapa nilai <strong>x</strong>?<br>2) Pada reaksi <strong>2H<sub>2</sub> + O<sub>2</sub> &rarr; 2H<sub>2</sub>O</strong> dengan <strong>4 mol H<sub>2</sub></strong> dan <strong>3 mol O<sub>2</sub></strong>, lengkapi mol akhir pada Tabel MRS:",
        "fields_schema": [
            {"key": "lks4_x", "label": "Nilai x Hidrat", "type": "number", "step": "1", "expected": 5, "tolerance": 0.1},
            {"key": "lks4_h2", "label": "Sisa H₂ (mol)", "type": "number", "step": "1", "expected": 0, "tolerance": 0.1},
            {"key": "lks4_o2", "label": "Sisa O₂ (mol)", "type": "number", "step": "1", "expected": 1, "tolerance": 0.1},
            {"key": "lks4_h2o", "label": "Produk H₂O (mol)", "type": "number", "step": "1", "expected": 4, "tolerance": 0.1},
        ],
    },
]


def _load_stoikiolab_html() -> Optional[str]:
    if TEMPLATE_PATH.exists():
        return TEMPLATE_PATH.read_text(encoding="utf-8")
    return None


def _resolve_material_scenario(title: str) -> Optional[Tuple[int, str]]:
    t = (title or "").lower()
    mapping = [
        ("lavoisier", 1, "lavoisier"),
        ("proust", 1, "proust"),
        ("dalton", 1, "dalton"),
        ("gay-lussac", 1, "gaylussac"),
        ("gay lussac", 1, "gaylussac"),
        ("avogadro", 1, "gaylussac"),
        ("gas", 2, "gas"),
        ("molaritas", 2, "molaritas"),
        ("mol", 2, "mol"),
        ("kadar unsur", 3, "kadar_unsur"),
        ("kadar", 3, "kadar"),
        ("empiris", 4, "re_rm"),
        ("hidrat", 4, "hidrat"),
        ("pembatas", 4, "pembatas"),
    ]
    for kw, mod, scen in mapping:
        if kw in t:
            return (mod, scen)
    return None


def _customize_html_for_material(base_html: str, title: str) -> str:
    resolved = _resolve_material_scenario(title)
    if not resolved:
        return base_html
    mod, scen = resolved
    return base_html.replace(
        "switchTab('beranda');\n      selectModule(1, 'lavoisier');",
        f"switchTab('lab');\n      selectModule({mod}, '{scen}');",
    )


DEFAULT_LKS_QUIZ_TITLE = "LKS Digital Stoikiometri Fase F"

DEFAULT_LKS_QUESTIONS = [
    {
        "metric": "Hukum Dasar (Proust)",
        "question_text": "[LKS Kegiatan 1] Pada perbandingan massa tetap Fe : S = 7 : 4, jika kamu mereaksikan 14 g Fe dan 10 g S di Virtual Lab, berapakah massa FeS yang terbentuk dan massa S yang tersisa?",
        "options": [
            {"id": "A", "text": "24 g FeS, sisa 0 g S"},
            {"id": "B", "text": "22 g FeS, sisa 2 g S"},
            {"id": "C", "text": "22 g FeS, sisa 2 g Fe"},
            {"id": "D", "text": "18 g FeS, sisa 6 g S"},
        ],
        "correct_answer": "B",
        "weight_score": 20,
    },
    {
        "metric": "Volume Molar STP & Gas Ideal",
        "question_text": "[LKS Kegiatan 2] Atur n = 0,5 mol pada Virtual Lab Gas. Berapakah volume gas pada kondisi STP (0°C, 1 atm) dan pada kondisi 27°C (300 K), 2 atm?",
        "options": [
            {"id": "A", "text": "STP = 11,2 L; Non-STP = 6,15 L"},
            {"id": "B", "text": "STP = 22,4 L; Non-STP = 12,30 L"},
            {"id": "C", "text": "STP = 11,2 L; Non-STP = 12,30 L"},
            {"id": "D", "text": "STP = 5,6 L; Non-STP = 3,075 L"},
        ],
        "correct_answer": "A",
        "weight_score": 20,
    },
    {
        "metric": "Kadar Zat & Kadar Unsur",
        "question_text": "[LKS Kegiatan 3] Uji di Virtual Lab Kadar Zat: (a) 20 g NaCl + 80 g air menghasilkan % massa berapa, dan (b) berapa % unsur N dalam Urea CO(NH₂)₂ (Mr = 60, Ar N = 14)?",
        "options": [
            {"id": "A", "text": "25% NaCl; 23,3% N"},
            {"id": "B", "text": "20% NaCl; 28,0% N"},
            {"id": "C", "text": "20% NaCl; 46,7% N"},
            {"id": "D", "text": "80% NaCl; 46,7% N"},
        ],
        "correct_answer": "C",
        "weight_score": 20,
    },
    {
        "metric": "Senyawa Hidrat & Pereaksi Pembatas",
        "question_text": "[LKS Kegiatan 4a] Pemanasan 24,95 g CuSO₄·xH₂O di Virtual Lab menyisakan 15,95 g CuSO₄ anhidrat (Mr CuSO₄ = 159,5; Mr H₂O = 18). Berapakah nilai x (jumlah air kristal)?",
        "options": [
            {"id": "A", "text": "x = 2"},
            {"id": "B", "text": "x = 3"},
            {"id": "C", "text": "x = 5"},
            {"id": "D", "text": "x = 7"},
        ],
        "correct_answer": "C",
        "weight_score": 20,
    },
    {
        "metric": "Senyawa Hidrat & Pereaksi Pembatas",
        "question_text": "[LKS Kegiatan 4b] Pada reaksi 2H₂ + O₂ → 2H₂O dengan 4 mol H₂ dan 3 mol O₂ di Virtual Lab, berapakah sisa H₂, sisa O₂, dan produk H₂O yang terbentuk?",
        "options": [
            {"id": "A", "text": "Sisa H₂ = 0 mol; Sisa O₂ = 1 mol; Produk H₂O = 4 mol"},
            {"id": "B", "text": "Sisa H₂ = 1 mol; Sisa O₂ = 0 mol; Produk H₂O = 3 mol"},
            {"id": "C", "text": "Sisa H₂ = 0 mol; Sisa O₂ = 0 mol; Produk H₂O = 6 mol"},
            {"id": "D", "text": "Sisa H₂ = 2 mol; Sisa O₂ = 1 mol; Produk H₂O = 2 mol"},
        ],
        "correct_answer": "A",
        "weight_score": 20,
    },
]


async def seed_stoikiolab_defaults(db: AsyncSession) -> None:
    """Ensure virtual_labs.html column exists and populate virtual_labs + worksheets."""
    await db.execute(text("ALTER TABLE virtual_labs ADD COLUMN IF NOT EXISTS html TEXT"))

    base_html = _load_stoikiolab_html()

    mod_res = await db.execute(select(Module).where(Module.title == STOIKIOLAB_MODULE_TITLE))
    module = mod_res.scalar_one_or_none()
    if not module:
        module = Module(
            grade_level=GradeLevel.XI,
            title=STOIKIOLAB_MODULE_TITLE,
            order_index=1,
        )
        db.add(module)
        await db.flush()

    mat_res = await db.execute(select(Material).where(Material.title == STOIKIOLAB_MATERIAL_TITLE))
    material = mat_res.scalar_one_or_none()
    if not material:
        material = Material(
            module_id=module.id,
            title=STOIKIOLAB_MATERIAL_TITLE,
            content_html=STOIKIOLAB_GUIDE_HTML,
            order_index=1,
            is_published=True,
        )
        db.add(material)
        await db.flush()

    lab_res = await db.execute(select(VirtualLab).where(VirtualLab.material_id == material.id))
    vlab = lab_res.scalar_one_or_none()
    if not vlab:
        vlab = VirtualLab(
            material_id=material.id,
            ai_prompt_history="Seeded StoikioLab 3D/MR 12 Skenario",
            config_data=STOIKIOLAB_CONFIG,
            html=base_html,
            status=VirtualLabStatus.READY,
        )
        db.add(vlab)
        await db.flush()
    elif base_html and not vlab.html:
        vlab.html = base_html
        db.add(vlab)

    # Also ensure every existing material has a virtual_labs entry with html populated
    if base_html:
        all_mats = (await db.execute(select(Material))).scalars().all()
        for mat in all_mats:
            existing_lab = (
                await db.execute(select(VirtualLab).where(VirtualLab.material_id == mat.id))
            ).scalar_one_or_none()
            custom_html = _customize_html_for_material(base_html, mat.title)
            resolved = _resolve_material_scenario(mat.title)
            cfg = {
                **STOIKIOLAB_CONFIG,
                "lab_title": f"StoikioLab 3D/MR — {mat.title}",
                "default_module": resolved[0] if resolved else 1,
                "default_scenario": resolved[1] if resolved else "lavoisier",
            }
            if not existing_lab:
                db.add(
                    VirtualLab(
                        material_id=mat.id,
                        ai_prompt_history="Auto-populated StoikioLab 3D/MR HTML",
                        config_data=cfg,
                        html=custom_html,
                        status=VirtualLabStatus.READY,
                    )
                )
            elif not existing_lab.html:
                existing_lab.html = custom_html
                db.add(existing_lab)

    ws_res = await db.execute(select(Worksheet).where(Worksheet.virtual_lab_id == vlab.id))
    existing_titles = {w.title for w in ws_res.scalars().all()}
    for item in DEFAULT_WORKSHEETS:
        if item["title"] not in existing_titles:
            db.add(
                Worksheet(
                    material_id=material.id,
                    virtual_lab_id=vlab.id,
                    title=item["title"],
                    module_number=item["module_number"],
                    scenario_refs=item["scenario_refs"],
                    prompt_html=item["prompt_html"],
                    fields_schema=item["fields_schema"],
                    order_index=item["order_index"],
                    is_published=True,
                )
            )

    await db.commit()

    # Seed LKS Digital into quizzes, evaluation_metrics, and questions (1-to-1 with module)
    quiz_res = await db.execute(select(Quiz).where(Quiz.module_id == module.id))
    quiz = quiz_res.scalar_one_or_none()
    if not quiz:
        quiz = Quiz(
            module_id=module.id,
            title=DEFAULT_LKS_QUIZ_TITLE,
            time_limit_minutes=30,
            is_active=True,
        )
        db.add(quiz)
        await db.flush()

    existing_metrics = {
        m.metric_name: m
        for m in (
            await db.execute(select(EvaluationMetric).where(EvaluationMetric.module_id == module.id))
        )
        .scalars()
        .all()
    }
    for q_item in DEFAULT_LKS_QUESTIONS:
        m_name = q_item["metric"]
        if m_name not in existing_metrics:
            metric = EvaluationMetric(module_id=module.id, metric_name=m_name)
            db.add(metric)
            await db.flush()
            existing_metrics[m_name] = metric

    existing_q_texts = {
        q.question_text
        for q in (await db.execute(select(Question).where(Question.quiz_id == quiz.id)))
        .scalars()
        .all()
    }
    for q_item in DEFAULT_LKS_QUESTIONS:
        if q_item["question_text"] not in existing_q_texts:
            db.add(
                Question(
                    quiz_id=quiz.id,
                    metric_id=existing_metrics[q_item["metric"]].id,
                    question_text=q_item["question_text"],
                    question_type=QuestionType.MULTIPLE_CHOICE,
                    options=q_item["options"],
                    correct_answer=q_item["correct_answer"],
                    weight_score=q_item["weight_score"],
                )
            )

    await db.commit()


async def main() -> None:
    async with AsyncSessionLocal() as db:
        await seed_stoikiolab_defaults(db)
    print("StoikioLab 3D/MR & LKS Digital seeded successfully.")


if __name__ == "__main__":
    asyncio.run(main())
