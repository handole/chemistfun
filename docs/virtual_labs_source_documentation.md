# Dokumentasi Source Code Fitur Virtual Labs — KimiFun

Dokumen ini berisi kompilasi *source code* dan spesifikasi arsitektur yang berfokus khusus pada fitur **Virtual Labs (Laboratorium Maya)** pada aplikasi **KimiFun** untuk kebutuhan dokumentasi tesis, mencakup lapisan **Docker**, **Skema Database**, **Backend (FastAPI)**, dan **Frontend (Vue 3)**.

---

## Daftar Isi

1. [Ringkasan Arsitektur Virtual Labs](#1-ringkasan-arsitektur-virtual-labs)
2. [Konfigurasi Docker & Deployment](#2-konfigurasi-docker--deployment)
   - [2.1 `docker-compose.yml`](#21-docker-composeyml)
   - [2.2 `backend/Dockerfile`](#22-backenddockerfile)
   - [2.3 `frontend/Dockerfile`](#23-frontenddockerfile)
3. [Skema Database (PostgreSQL & SQLAlchemy ORM)](#3-skema-database-postgresql--sqlalchemy-orm)
   - [3.1 Diagram Relasi Entitas (ERD)](#31-diagram-relasi-entitas-erd)
   - [3.2 Rincian Tabel Terkait Virtual Labs](#32-rincian-tabel-terkait-virtual-labs)
   - [3.3 Model ORM (`backend/app/modules/content/models.py`)](#33-model-orm-backendappmodulescontentmodelspy)
4. [Source Code Backend (FastAPI)](#4-source-code-backend-fastapi)
   - [4.1 Entrypoint Aplikasi (`backend/app/main.py`)](#41-entrypoint-aplikasi-backendappmainpy)
   - [4.2 Skema Validasi Pydantic (`backend/app/modules/content/schemas.py`)](#42-skema-validasi-pydantic-backendappmodulescontentschemaspy)
   - [4.3 Controller Database (`backend/app/modules/content/controller.py`)](#43-controller-database-backendappmodulescontentcontrollerpy)
   - [4.4 Engine Verifikasi Kimia (`backend/app/modules/content/chemistry_engine.py`)](#44-engine-verifikasi-kimia-backendappmodulescontentchemistry_enginepy)
   - [4.5 Router Endpoint Virtual Labs (`backend/app/modules/content/router.py`)](#45-router-endpoint-virtual-labs-backendappmodulescontentrouterpy)
   - [4.6 AI Generator & Prompt Engine (`prompt_engine.py` & `ai_generator.py`)](#46-ai-generator--prompt-engine-prompt_enginepy--ai_generatorpy)
5. [Source Code Frontend (Vue 3 + Tailwind CSS)](#5-source-code-frontend-vue-3--tailwind-css)
   - [5.1 API Client Virtual Labs (`frontend/src/api/client.js`)](#51-api-client-virtual-labs-frontendapiclientjs)
   - [5.2 Routing Tampilan (`frontend/src/App.vue`)](#52-routing-tampilan-frontendsrcappvue)
   - [5.3 Simulasi Stoikiometri Multi-Representasi (`frontend/src/views/virtual-lab/StoichiometryLab.vue`)](#53-simulasi-stoikiometri-multi-representasi-frontendsrcviewsvirtual-labstoichiometrylabvue)
   - [5.4 Konfigurasi Lab Guru & AI Generator (`frontend/src/views/teacher/VirtualLabConfigView.vue`)](#54-konfigurasi-lab-guru--ai-generator-frontendsrcviewsteachervirtuallabconfigviewvue)
   - [5.5 Eksekusi Lab Titrasi pada Dashboard Siswa (`frontend/src/views/student/StudentDashboard.vue`)](#55-eksekusi-lab-titrasi-pada-dashboard-siswa-frontendsrcviewsstudentstudentdashboardvue)
6. [Prototipe Antarmuka Web Virtual Labs (Web View)](#6-prototipe-antarmuka-web-virtual-labs-web-view)
   - [6.1 Halaman Lab Stoikiometri Multi-Representasi (`StoichiometryLab.vue`)](#61-halaman-lab-stoikiometri-multi-representasi-stoichiometrylabvue)
   - [6.2 Halaman Konfigurasi Lab Virtual Guru (`VirtualLabConfigView.vue`)](#62-halaman-konfigurasi-lab-virtual-guru-virtuallabconfigviewvue)
   - [6.3 Halaman Eksekusi Lab Titrasi Siswa (`StudentDashboard.vue`)](#63-halaman-eksekusi-lab-titrasi-siswa-studentdashboardvue)

---

## 1. Ringkasan Arsitektur Virtual Labs

Fitur Virtual Labs pada KimiFun terdiri dari dua mode eksperimen interaktif:
1. **Lab Stoikiometri (E-LKPD Multi-Representasi)**:
   - Terdiri dari 5 tahap pembelajaran (*Konsep Mol*, *Hukum Lavoisier*, *Penyetaraan Reaksi*, *Pereaksi Pembatas*, dan *Stoikiometri Larutan*).
   - Menampilkan 3 jendela representasi kimia secara bersamaan: **Makroskopik** (fenomena visual), **Submikroskopik** (simulasi partikel HTML5 Canvas), dan **Simbolik & Latihan** (rumus, kontrol parameter, dan verifikasi jawaban ke backend).
   - Validasi jawaban siswa diproses di server melalui `ChemistryEngine.verify_stoichiometry_inquiry` pada endpoint `POST /api/content/labs/verify-inquiry`.
2. **Lab Titrasi Asam-Basa Kustom (Berbasis Konfigurasi Guru & AI)**:
   - Setiap lab terikat **1-to-1** dengan entitas `Material` pada tabel `virtual_labs`.
   - Guru dapat menyusun parameter eksperimen secara manual maupun menggunakan AI (*Prompt-to-JSON*) melalui endpoint `POST /api/content/labs/generate-ai`, lalu menyimpannya ke kolom `config_data` bertipe `JSONB` melalui `PUT /api/content/materials/{material_uuid}/lab`.
   - Siswa menjalankan simulasi titrasi interaktif (kontrol kran buret, perubahan warna indikator, perhitungan pH dan titik ekuivalen secara *real-time*) melalui `StudentDashboard.vue`.

---

## 2. Konfigurasi Docker & Deployment

### 2.1 `docker-compose.yml`

Mengorkestrasi 3 layanan utama dalam jaringan bridge `KimiFun_network`: `postgres` (PostgreSQL 16), `backend` (FastAPI/Uvicorn), dan `frontend` (Vue 3/Vite).

```yaml
services:
  # =========================================================================
  # 1. DATABASE SERVICE (PostgreSQL)
  # =========================================================================
  postgres:
    image: postgres:16-alpine
    container_name: KimiFun_postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-postgres}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-postgres}
      POSTGRES_DB: ${POSTGRES_DB:-KimiFun_db}
    ports:
      # Bind to 127.0.0.1 to avoid exposing database directly to public network
      - "127.0.0.1:${POSTGRES_PORT:-5432}:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-postgres} -d ${POSTGRES_DB:-KimiFun_db}"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - KimiFun_network

  # =========================================================================
  # 2. BACKEND SERVICE (FastAPI)
  # =========================================================================
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: KimiFun_backend
    restart: unless-stopped
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER:-postgres}:${POSTGRES_PASSWORD:-postgres}@postgres:5432/${POSTGRES_DB:-KimiFun_db}
      ENVIRONMENT: ${ENVIRONMENT:-development}
      SECRET_KEY: ${SECRET_KEY:-KimiFun-insecure-development-secret-key-change-in-production-1234567890}
      CORS_ORIGINS: ${CORS_ORIGINS:-}
      CORS_ORIGIN_REGEX: ${CORS_ORIGIN_REGEX:-}
      AI_PROVIDER: ${AI_PROVIDER:-9router}
      TEACHER_INVITE_CODE: ${TEACHER_INVITE_CODE:-}
      NINE_ROUTER_API_KEY: ${NINE_ROUTER_API_KEY:-}
      NINE_ROUTER_BASE_URL: ${NINE_ROUTER_BASE_URL:-http://100.119.135.29:8080/v1}
      NINE_ROUTER_MODEL: ${NINE_ROUTER_MODEL:-ag/gemini-3.8-flash-medium}
      GEMINI_API_KEY: ${GEMINI_API_KEY:-}
      GEMINI_MODEL: ${GEMINI_MODEL:-gemini-3.8-flash}
    ports:
      # Bind to 127.0.0.1; frontend proxies /api to http://backend:8000 via internal Docker network
      - "127.0.0.1:${BACKEND_PORT:-8000}:8000"
    volumes:
      - ./backend:/app
    depends_on:
      postgres:
        condition: service_healthy
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 ${UVICORN_EXTRA_ARGS:---reload}
    networks:
      - KimiFun_network

  # =========================================================================
  # 3. FRONTEND SERVICE (Vue.js 3 / Vite)
  # =========================================================================
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: KimiFun_frontend
    restart: unless-stopped
    ports:
      # ponytail: bind 127.0.0.1 by default; override FRONTEND_HOST_IP in .env for tailscale or public bind
      - "${FRONTEND_HOST_IP:-127.0.0.1}:${FRONTEND_PORT:-5173}:5173"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    environment:
      - BACKEND_URL=http://backend:8000
      - VITE_API_BASE_URL=http://localhost:8000
    depends_on:
      - backend
    networks:
      - KimiFun_network

volumes:
  postgres_data:
    driver: local

networks:
  KimiFun_network:
    driver: bridge
```

### 2.2 `backend/Dockerfile`

```dockerfile
FROM python:3.10-slim

# Prevent Python from writing pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend application code
COPY . .

# Expose FastAPI default port
EXPOSE 8000

# Start FastAPI server with live-reload
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

### 2.3 `frontend/Dockerfile`

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

---

## 3. Skema Database (PostgreSQL & SQLAlchemy ORM)

### 3.1 Diagram Relasi Entitas (ERD)

Virtual Lab terhubung secara hierarkis ke modul kurikulum dan materi pembelajaran (`modules` -> `materials` -> `virtual_labs`).

```mermaid
erDiagram
    modules ||--o{ materials : "berisi (1:N)"
    materials ||--o| virtual_labs : "memiliki simulasi (1:1)"

    modules {
        int id PK
        uuid uuid UK
        grade_level grade_level "X | XI | XII"
        varchar title
        int order_index
    }

    materials {
        int id PK
        uuid uuid UK
        int module_id FK
        varchar title
        text content_html
        int order_index
        boolean is_published
    }

    virtual_labs {
        int id PK
        uuid uuid UK
        int material_id FK, UK "Relasi 1-to-1"
        text ai_prompt_history
        jsonb config_data "Parameter simulasi"
        virtual_lab_status status "draft | generating | ready | error"
    }
```

### 3.2 Rincian Tabel Terkait Virtual Labs

#### Tabel `modules`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Auto-increment | ID internal modul |
| `uuid` | `UUID` | Unique, Not Null, Index | Public identifier (`uuid4`) |
| `grade_level` | `ENUM ('X', 'XI', 'XII')` | Not Null, Index, Default `'X'` | Tingkatan kelas |
| `title` | `VARCHAR(255)` | Not Null | Judul bab/modul |
| `order_index` | `INTEGER` | Not Null, Default `0` | Urutan tampilan |

#### Tabel `materials`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Auto-increment | ID internal materi |
| `uuid` | `UUID` | Unique, Not Null, Index | Public identifier (`uuid4`) |
| `module_id` | `INTEGER` | FK -> `modules.id` (`CASCADE`), Not Null, Index | ID Modul induk |
| `title` | `VARCHAR(255)` | Not Null | Judul materi |
| `content_html` | `TEXT` | Nullable | Konten HTML materi |
| `order_index` | `INTEGER` | Not Null, Default `0` | Urutan materi |
| `is_published` | `BOOLEAN` | Not Null, Default `False` | Status publikasi |

#### Tabel `virtual_labs`
Menyimpan konfigurasi simulasi interaktif lab kimia dengan relasi **1-to-1** terhadap `materials`.

| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Auto-increment | ID internal virtual lab |
| `uuid` | `UUID` | Unique, Not Null, Index | Public identifier (`uuid4`) |
| `material_id` | `INTEGER` | FK -> `materials.id` (`CASCADE`), Unique, Not Null | Relasi 1-to-1 ke materi |
| `ai_prompt_history` | `TEXT` | Nullable | Riwayat prompt guru / catatan panduan praktikum |
| `config_data` | `JSONB` | Not Null, Default `{}` | Parameter simulasi (`lab_title`, `solution_name`, `solution_molarity`, `titrant_name`, `titrant_molarity`, `indicator_type`, `color_start`, `color_end`, `max_volume_ml`, dll.) |
| `status` | `ENUM ('draft', 'generating', 'ready', 'error')` | Not Null, Default `'draft'` | Status kesiapan virtual lab |

### 3.3 Model ORM (`backend/app/modules/content/models.py`)

```python
import enum
import uuid as py_uuid
from typing import TYPE_CHECKING, Any, Dict, List, Optional

from sqlalchemy import Boolean, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.modules.classes.models import GradeLevel

if TYPE_CHECKING:
    from app.modules.assessment.models import EvaluationMetric, Quiz


class VirtualLabStatus(str, enum.Enum):
    DRAFT = "draft"
    GENERATING = "generating"
    READY = "ready"
    ERROR = "error"


class Module(Base):
    """Bab atau topik besar pembelajaran per tingkatan kelas (X, XI, XII)."""
    __tablename__ = "modules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    uuid: Mapped[py_uuid.UUID] = mapped_column(UUID(as_uuid=True), default=py_uuid.uuid4, unique=True, nullable=False, index=True)
    grade_level: Mapped[GradeLevel] = mapped_column(
        Enum(GradeLevel, name="grade_level", native_enum=True, values_callable=lambda x: [e.value for e in x]),
        default=GradeLevel.X,
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    materials: Mapped[List["Material"]] = relationship("Material", back_populates="module", cascade="all, delete-orphan", order_by="Material.order_index")
    evaluation_metrics: Mapped[List["EvaluationMetric"]] = relationship("EvaluationMetric", back_populates="module", cascade="all, delete-orphan")
    quiz: Mapped[Optional["Quiz"]] = relationship("Quiz", back_populates="module", uselist=False, cascade="all, delete-orphan")


class Material(Base):
    """Materi teoritikal di dalam modul."""
    __tablename__ = "materials"

    id: Mapped[int] = mapped_column(Integer,primary_key=True,autoincrement=True)
    uuid: Mapped[py_uuid.UUID] = mapped_column(UUID(as_uuid=True),default=py_uuid.uuid4,unique=True,nullable=False,index=True)
    module_id: Mapped[int] = mapped_column(Integer,ForeignKey("modules.id", ondelete="CASCADE"),nullable=False,index=True)
    title: Mapped[str] = mapped_column(String(255),nullable=False)
    content_html: Mapped[Optional[str]] = mapped_column(Text,nullable=True)
    order_index: Mapped[int] = mapped_column(Integer,default=0,nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean,default=False,nullable=False)

    # Relationships
    module: Mapped["Module"] = relationship("Module",back_populates="materials")
    virtual_lab: Mapped[Optional["VirtualLab"]] = relationship("VirtualLab",back_populates="material",uselist=False,cascade="all, delete-orphan")


class VirtualLab(Base):
    """Menyimpan konfigurasi animasi simulasi (termasuk hasil generate AI)."""
    __tablename__ = "virtual_labs"

    id: Mapped[int] = mapped_column(Integer,primary_key=True,autoincrement=True)
    uuid: Mapped[py_uuid.UUID] = mapped_column(UUID(as_uuid=True),default=py_uuid.uuid4,unique=True,nullable=False,index=True)
    material_id: Mapped[int] = mapped_column(Integer,ForeignKey("materials.id", ondelete="CASCADE"),unique=True,nullable=False)
    ai_prompt_history: Mapped[Optional[str]] = mapped_column(Text,nullable=True)
    config_data: Mapped[Dict[str, Any]] = mapped_column(JSONB,default=dict,nullable=False)
    status: Mapped[VirtualLabStatus] = mapped_column(Enum(    VirtualLabStatus,    name="virtual_lab_status",    native_enum=True,    values_callable=lambda x: [e.value for e in x],),default=VirtualLabStatus.DRAFT,nullable=False)

    # Relationships
    material: Mapped["Material"] = relationship("Material",back_populates="virtual_lab")


__all__ = ["VirtualLabStatus", "Module", "Material", "VirtualLab"]
```

---

## 4. Source Code Backend (FastAPI)

### 4.1 Entrypoint Aplikasi (`backend/app/main.py`)

Menginisialisasi tabel database saat startup melalui `lifespan` (`Base.metadata.create_all`) serta mendaftarkan `content_router` di bawah prefix `/api`.

```python
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine
from app.core.config import CORS_ORIGINS, CORS_ORIGIN_REGEX, ENVIRONMENT
import app.modules  # Register all models with Base.metadata

# Import all routers
from app.modules.auth.router import router as auth_router
from app.modules.users.router import router as users_router
from app.modules.classes.router import router as classes_router
from app.modules.content.router import router as content_router
from app.modules.assessment.router import router as assessment_router
from app.modules.journals.router import router as journals_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure database tables exist upon startup asynchronously in development
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


is_production = ENVIRONMENT.lower() == "production"

app = FastAPI(
    title="KimiFun API",
    version="1.0.0",
    description="API Backend untuk Laboratorium Maya & Platform Pembelajaran Kimia",
    lifespan=lifespan,
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
    openapi_url=None if is_production else "/openapi.json",
)

# CORS Configuration (Supports localhost, Tailscale Funnel *.ts.net, and Tailscale IP)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX if CORS_ORIGIN_REGEX else None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers under /api prefix
API_PREFIX = "/api"

app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(users_router, prefix=API_PREFIX)
app.include_router(classes_router, prefix=API_PREFIX)
app.include_router(content_router, prefix=API_PREFIX)
app.include_router(assessment_router, prefix=API_PREFIX)
app.include_router(journals_router, prefix=API_PREFIX)
```

### 4.2 Skema Validasi Pydantic (`backend/app/modules/content/schemas.py`)

Skema request dan response yang digunakan oleh endpoint Virtual Labs (CRUD konfigurasi lab, verifikasi jawaban E-LKPD, dan generasi parameter lab via AI).

```python
from typing import Any, Dict, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.modules.content.models import VirtualLabStatus


# --- VirtualLab Schemas ---

class VirtualLabBase(BaseModel):
    ai_prompt_history: Optional[str] = Field(None, description="Teacher prompt history to AI")
    config_data: Dict[str, Any] = Field(default_factory=dict, description="AI/Simulation config parameters for Vue.js")
    status: VirtualLabStatus = Field(default=VirtualLabStatus.DRAFT, description="Status of the virtual lab")


class VirtualLabCreate(VirtualLabBase):
    material_id: int = Field(..., description="1-to-1 material ID")


class VirtualLabUpdate(BaseModel):
    ai_prompt_history: Optional[str] = None
    config_data: Optional[Dict[str, Any]] = None
    status: Optional[VirtualLabStatus] = None


class VirtualLabResponse(VirtualLabBase):
    id: int
    uuid: UUID
    material_id: int

    model_config = ConfigDict(from_attributes=True)


class VerifyInquiryRequest(BaseModel):
    stage: int = Field(..., ge=1, le=5, description="Stage number 1 to 5")
    user_answer: Any = Field(..., description="Student answer (float, string, or dict)")
    inputs: Dict[str, Any] = Field(default_factory=dict, description="Current simulation state/inputs")


class VerifyInquiryResponse(BaseModel):
    is_correct: bool
    correct_value: Optional[Any] = None
    explanation: str


class AILabGenerateRequest(BaseModel):
    teacher_prompt: str = Field(..., min_length=3, description="Prompt guru ke AI")
    material_uuid: Optional[UUID] = Field(None, description="UUID materi kimia terkait")


class AILabGenerateResponse(BaseModel):
    config_data: Dict[str, Any]
    ai_prompt_history: str
```

### 4.3 Controller Database (`backend/app/modules/content/controller.py`)

Bagian operasi `VirtualLab` pada `ContentController` (asynchronous SQLAlchemy 2.0):

```python
    # =========================================================================
    # VirtualLab Operations (1-to-1 with Material)
    # =========================================================================

    @staticmethod
    async def list_virtual_labs(
        db: AsyncSession,
        skip: int = 0,
        limit: int = 50,
        status: Optional[VirtualLabStatus] = None,
    ) -> List[VirtualLab]:
        query = select(VirtualLab).offset(skip).limit(limit).order_by(VirtualLab.id.desc())
        if status:
            query = query.where(VirtualLab.status == status)
        result = await db.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def get_virtual_lab_by_id(db: AsyncSession, lab_id: int) -> Optional[VirtualLab]:
        result = await db.execute(select(VirtualLab).where(VirtualLab.id == lab_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_virtual_lab_by_uuid(db: AsyncSession, lab_uuid: UUID) -> Optional[VirtualLab]:
        result = await db.execute(select(VirtualLab).where(VirtualLab.uuid == lab_uuid))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_virtual_lab_by_material(db: AsyncSession, material_id: int) -> Optional[VirtualLab]:
        result = await db.execute(select(VirtualLab).where(VirtualLab.material_id == material_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create_or_update_virtual_lab(db: AsyncSession, obj_in: VirtualLabCreate) -> VirtualLab:
        existing = await ContentController.get_virtual_lab_by_material(db, material_id=obj_in.material_id)
        if existing:
            existing.ai_prompt_history = obj_in.ai_prompt_history
            existing.config_data = obj_in.config_data
            existing.status = obj_in.status
            db.add(existing)
            await db.commit()
            await db.refresh(existing)
            return existing

        db_obj = VirtualLab(
            material_id=obj_in.material_id,
            ai_prompt_history=obj_in.ai_prompt_history,
            config_data=obj_in.config_data,
            status=obj_in.status,
        )
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    @staticmethod
    async def update_virtual_lab(
        db: AsyncSession,
        db_obj: VirtualLab,
        obj_in: Union[VirtualLabUpdate, Dict[str, Any]],
    ) -> VirtualLab:
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            if hasattr(db_obj, field):
                setattr(db_obj, field, value)

        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    @staticmethod
    async def delete_virtual_lab(db: AsyncSession, lab_id: int) -> Optional[VirtualLab]:
        lab_obj = await ContentController.get_virtual_lab_by_id(db, lab_id=lab_id)
        if lab_obj:
            await db.delete(lab_obj)
            await db.commit()
        return lab_obj
```

### 4.4 Engine Verifikasi Kimia (`backend/app/modules/content/chemistry_engine.py`)

Menangani validasi perhitungan stoikiometri dan hukum dasar kimia untuk 5 tahap praktikum E-LKPD.

```python
"""Service engine perhitungan dan verifikasi kimia untuk virtual lab."""
from typing import Any, Dict, Tuple


class ChemistryEngine:
    @staticmethod
    def verify_stoichiometry_inquiry(
        stage: int, user_answer: Any, inputs: Dict[str, Any]
    ) -> Tuple[bool, Any, str]:
        """
        Memvalidasi jawaban inquiry E-LKPD berdasarkan tahapan pembelajaran.
        Return: (is_correct, correct_value, explanation)
        """
        try:
            if stage == 1:
                # Konsep Mol: n = m / Ar (Fe: Ar = 56)
                mass = float(inputs.get("mass", 56))
                ar = float(inputs.get("ar", 56))
                expected = round(mass / ar, 3)
                ans = float(user_answer)
                is_correct = abs(ans - expected) < 0.05
                explanation = (
                    f"Benar! Mol (n) = Massa / Ar = {mass} / {ar} = {expected} mol."
                    if is_correct
                    else f"Kurang tepat. Perhitungan benar: {mass} / {ar} = {expected} mol."
                )
                return is_correct, expected, explanation

            elif stage == 2:
                # Hukum Lavoisier: Wadah Terbuka vs Tertutup
                ans_str = str(user_answer).lower().strip()
                # Pada wadah terbuka, gas CO2 keluar sehingga massa tampak tidak kekal
                is_correct = ans_str in ["false", "tidak terbukti", "tidak"]
                expected = "false"
                explanation = (
                    "Tepat! Pada wadah terbuka, gas CO₂ lepas ke udara sehingga massa terukur berkurang. "
                    "Hukum Lavoisier berlaku pada sistem tertutup."
                    if is_correct
                    else "Pilihan keliru. Gas CO₂ yang lepas ke atmosfer menyebabkan penurunan massa terukur."
                )
                return is_correct, expected, explanation

            elif stage == 3:
                # Penyetaraan Reaksi: aN2 + bH2 -> cNH3 (1, 3, 2)
                # user_answer bisa berupa string "1,3,2" atau dict {a: 1, b: 3, c: 2}
                if isinstance(user_answer, dict):
                    a = int(user_answer.get("a", 0))
                    b = int(user_answer.get("b", 0))
                    c = int(user_answer.get("c", 0))
                else:
                    parts = [int(p.strip()) for p in str(user_answer).split(",") if p.strip()]
                    a, b, c = (parts[0], parts[1], parts[2]) if len(parts) >= 3 else (0, 0, 0)

                is_correct = (a == 1 and b == 3 and c == 2)
                expected = {"a": 1, "b": 3, "c": 2}
                explanation = (
                    "REAKSI SETARA! 1 N₂ + 3 H₂ → 2 NH₃ (2 atom N dan 6 atom H di kedua ruas)."
                    if is_correct
                    else "Belum setara. Koefisien setara terbulat adalah a=1, b=3, c=2."
                )
                return is_correct, expected, explanation

            elif stage == 4:
                # Pereaksi Pembatas 2H2 + O2 -> 2H2O
                h2 = float(inputs.get("h2", 4))
                o2 = float(inputs.get("o2", 2))

                ratio_h2 = h2 / 2.0
                ratio_o2 = o2 / 1.0
                ans_str = str(user_answer).strip().lower()

                if abs(ratio_h2 - ratio_o2) < 1e-6:
                    limiting = "Keduanya habis (ekuivalen)"
                    is_correct = any(term in ans_str for term in ["habis", "ekuivalen", "tidak ada", "setara", "keduanya"])
                    expected = limiting
                    explanation = (
                        f"Tepat! Rasio mol/koefisien kedua pereaksi sama (H₂: {h2}/2 = {ratio_h2}, O₂: {o2}/1 = {ratio_o2}). "
                        "Kedua pereaksi habis bereaksi bersamaan (tidak ada pereaksi pembatas)."
                        if is_correct
                        else f"Belum tepat. Rasio mol/koefisien sama (H₂: {h2}/2 = {ratio_h2}, O₂: {o2}/1 = {ratio_o2}). "
                        "Maka kedua pereaksi habis bereaksi bersamaan tanpa pembatas."
                    )
                elif ratio_h2 < ratio_o2:
                    limiting = "Gas H₂"
                    is_correct = "h2" in ans_str
                    expected = limiting
                    explanation = (
                        f"Tepat! Pereaksi pembatas adalah {limiting} karena rasio mol terhadap koefisiennya paling kecil ({ratio_h2} < {ratio_o2})."
                        if is_correct
                        else f"Belum tepat. Bandingkan n/koefisien: H₂ ({h2}/2 = {ratio_h2}) vs O₂ ({o2}/1 = {ratio_o2}). Pembatasnya adalah {limiting}."
                    )
                else:
                    limiting = "Gas O₂"
                    is_correct = "o2" in ans_str
                    expected = limiting
                    explanation = (
                        f"Tepat! Pereaksi pembatas adalah {limiting} karena rasio mol terhadap koefisiennya paling kecil ({ratio_o2} < {ratio_h2})."
                        if is_correct
                        else f"Belum tepat. Bandingkan n/koefisien: H₂ ({h2}/2 = {ratio_h2}) vs O₂ ({o2}/1 = {ratio_o2}). Pembatasnya adalah {limiting}."
                    )
                return is_correct, expected, explanation

            elif stage == 5:
                # Stoikiometri Larutan: Pb(NO3)2 + 2KI -> PbI2 (s) + 2KNO3
                # Endapan: mol PbI2 = 0.5 * mol KI. Massa = mol * Mr(461)
                vol_ml = float(inputs.get("vol_ml", 20))
                molarity = float(inputs.get("molarity", 0.1))
                mr = float(inputs.get("mr", 461))

                mol_ki = (vol_ml / 1000.0) * molarity
                mol_pbi2 = mol_ki * 0.5
                expected_mass = round(mol_pbi2 * mr, 3)

                ans = float(user_answer)
                is_correct = abs(ans - expected_mass) < 0.05
                explanation = (
                    f"Benar! Mol KI = {mol_ki:.4f} mol, mol PbI₂ = {mol_pbi2:.4f} mol. "
                    f"Massa endapan PbI₂ = {expected_mass} gram."
                    if is_correct
                    else f"Belum tepat. Hasil perhitungan: (V/1000) × M × 0.5 × Mr = {expected_mass} gram."
                )
                return is_correct, expected_mass, explanation

            return False, None, "Tahap tidak valid"
        except Exception as e:
            return False, None, f"Kesalahan format input: {str(e)}"
```

### 4.5 Router Endpoint Virtual Labs (`backend/app/modules/content/router.py`)

Endpoint REST API untuk fitur Virtual Labs (terpasang di bawah `/api/content`):

```python
@router.get(
    "/labs",
    response_model=List[VirtualLabResponse],
    summary="List all virtual lab configurations",
)
async def list_virtual_labs(
    status: Optional[VirtualLabStatus] = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await ContentController.list_virtual_labs(
        db, skip=skip, limit=limit, status=status
    )


@router.get(
    "/labs/{lab_uuid}",
    response_model=VirtualLabResponse,
    summary="Get virtual lab configuration by its own UUID",
)
async def get_virtual_lab_by_uuid(
    lab_uuid: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    lab = await ContentController.get_virtual_lab_by_uuid(db, lab_uuid=lab_uuid)
    if not lab:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Virtual lab '{lab_uuid}' not found.",
        )
    return lab


@router.get(
    "/materials/{material_uuid}/lab",
    response_model=VirtualLabResponse,
    summary="Get virtual lab configuration by material UUID",
)
async def get_virtual_lab(
    material_uuid: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    material = require_record(
        await ContentController.get_material_by_uuid(db, material_uuid=material_uuid),
        detail=f"Material '{material_uuid}' not found.",
    )
    lab = await ContentController.get_virtual_lab_by_material(db, material_id=material.id)
    if not lab:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No virtual lab configured for material '{material_uuid}'.",
        )
    return lab


@router.put(
    "/materials/{material_uuid}/lab",
    response_model=VirtualLabResponse,
    summary="Create or update virtual lab configuration for a material (Teacher only)",
)
async def upsert_virtual_lab(
    material_uuid: UUID,
    payload: VirtualLabCreate,
    current_user: User = Depends(require_teacher),
    db: AsyncSession = Depends(get_db),
):
    material = require_record(
        await ContentController.get_material_by_uuid(db, material_uuid=material_uuid),
        detail=f"Material '{material_uuid}' not found.",
    )
    payload_data = payload.model_dump()
    payload_data["material_id"] = material.id
    updated_payload = VirtualLabCreate(**payload_data)
    return await ContentController.create_or_update_virtual_lab(db, obj_in=updated_payload)


@router.patch(
    "/labs/{lab_uuid}",
    response_model=VirtualLabResponse,
    summary="Update virtual lab by UUID (Teacher only)",
)
async def update_virtual_lab(
    lab_uuid: UUID,
    payload: VirtualLabUpdate,
    current_user: User = Depends(require_teacher),
    db: AsyncSession = Depends(get_db),
):
    lab = require_record(
        await ContentController.get_virtual_lab_by_uuid(db, lab_uuid=lab_uuid),
        detail=f"Virtual lab '{lab_uuid}' not found.",
    )
    return await ContentController.update_virtual_lab(db, db_obj=lab, obj_in=payload)


@router.delete(
    "/labs/{lab_uuid}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete virtual lab by UUID (Teacher only)",
)
async def delete_virtual_lab(
    lab_uuid: UUID,
    current_user: User = Depends(require_teacher),
    db: AsyncSession = Depends(get_db),
):
    lab = require_record(
        await ContentController.get_virtual_lab_by_uuid(db, lab_uuid=lab_uuid),
        detail=f"Virtual lab '{lab_uuid}' not found.",
    )
    await ContentController.delete_virtual_lab(db, lab_id=lab.id)


@router.post(
    "/labs/verify-inquiry",
    response_model=VerifyInquiryResponse,
    summary="Verify student answer for E-LKPD inquiry question",
)
async def verify_inquiry_answer(
    payload: VerifyInquiryRequest,
    current_user: User = Depends(get_current_user),
):
    is_correct, correct_val, explanation = ChemistryEngine.verify_stoichiometry_inquiry(
        stage=payload.stage,
        user_answer=payload.user_answer,
        inputs=payload.inputs,
    )
    return VerifyInquiryResponse(
        is_correct=is_correct,
        correct_value=correct_val,
        explanation=explanation,
    )


@router.post(
    "/labs/generate-ai",
    response_model=AILabGenerateResponse,
    summary="Generate virtual lab simulation parameters using AI (Teacher only)",
)
async def generate_virtual_lab_ai(
    payload: AILabGenerateRequest,
    current_user: User = Depends(require_teacher),
    db: AsyncSession = Depends(get_db),
):
    mat_title = None
    mat_content = None
    if payload.material_uuid:
        mat = await ContentController.get_material_by_uuid(db, material_uuid=payload.material_uuid)
        if mat:
            mat_title = mat.title
            mat_content = mat.content_html

    try:
        config_data = await AIGenerator.generate_virtual_lab(
            teacher_prompt=payload.teacher_prompt,
            material_title=mat_title,
            material_content=mat_content,
        )
        return AILabGenerateResponse(
            config_data=config_data,
            ai_prompt_history=payload.teacher_prompt,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Gagal generate lab via AI: {str(exc)}",
        )
```

### 4.6 AI Generator & Prompt Engine (`prompt_engine.py` & `ai_generator.py`)

Bagian yang menyusun prompt terstruktur dan memanggil LLM (Google Gemini atau 9router/OpenAI-compatible) untuk menghasilkan JSON parameter simulasi Virtual Lab.

**`backend/app/services/prompt_engine.py` (Method `build_lab_generation_prompt`)**

```python
    @staticmethod
    def build_lab_generation_prompt(
        teacher_prompt: str,
        material_title: Optional[str] = None,
        material_content: Optional[str] = None,
    ) -> Dict[str, str]:
        """
        Menyusun instruksi system dan user prompt agar LLM menghasilkan konfigurasi JSON virtual lab.
        """
        system_instruction = (
            "Anda adalah KimiFun AI, asisten spesialis kurikulum kimia dan perancang simulasi laboratorium virtual. "
            "Tugas Anda adalah membaca permintaan guru kimia dan menghasilkan konfigurasi parameter simulasi eksperimen "
            "dalam format JSON murni TANPA markdown triple backtick (```json). "
            "Struktur JSON WAJIB memiliki keys berikut:\n"
            "{\n"
            '  "lab_title": "Judul Eksperimen (string)",\n'
            '  "lab_type": "titration" ATAU "stoichiometry" ATAU "reaction",\n'
            '  "solution_name": "Nama Larutan/Analit (string, sertakan rumus kimia)",\n'
            '  "solution_molarity": 0.1 (float, konsentrasi),\n'
            '  "titrant_name": "Nama Titran/Reaktan Kedua (string)",\n'
            '  "titrant_molarity": 0.1 (float),\n'
            '  "indicator_type": "Nama Indikator (string, cth: Phenolphthalein / Metil Merah / Tanpa Indikator)",\n'
            '  "color_start": "#HEXCOLOR (warna awal larutan)",\n'
            '  "color_end": "#HEXCOLOR (warna setelah bereaksi/titik akhir)",\n'
            '  "max_volume_ml": 50 (integer),\n'
            '  "instructions": "Petunjuk praktikum ringkas untuk siswa (string)"\n'
            "}"
        )

        user_content = f"Permintaan Guru: {teacher_prompt}\n"
        if material_title:
            user_content += f"Topik Materi Terkait: {material_title}\n"
        if material_content:
            user_content += f"Rangkuman Teori Materi:\n{material_content[:500]}\n"

        return {
            "system_instruction": system_instruction,
            "user_prompt": user_content,
        }
```

**`backend/app/services/ai_generator.py` (Method `generate_virtual_lab` & `generate_json`)**

```python
    @classmethod
    async def generate_json(cls, system_instruction: str, user_prompt: str) -> Dict[str, Any]:
        """Panggil provider terpilih dan pastikan return valid dictionary JSON."""
        provider = AI_PROVIDER.lower()
        if provider == "9router" or provider == "openai":
            raw_text = await cls._call_9router(system_instruction, user_prompt)
        else:
            raw_text = await cls._call_gemini(
                system_instruction, user_prompt, response_mime_type="application/json"
            )

        cleaned = cls._clean_json_text(raw_text)
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as e:
            raise RuntimeError(f"AI mengembalikan respons yang bukan JSON valid: {cleaned}") from e

    @classmethod
    async def generate_virtual_lab(
        cls,
        teacher_prompt: str,
        material_title: Optional[str] = None,
        material_content: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Menghasilkan konfigurasi lab virtual kimia berbasis prompt guru."""
        prompt_data = PromptEngine.build_lab_generation_prompt(
            teacher_prompt=teacher_prompt,
            material_title=material_title,
            material_content=material_content,
        )
        return await cls.generate_json(
            system_instruction=prompt_data["system_instruction"],
            user_prompt=prompt_data["user_prompt"],
        )
```

---

## 5. Source Code Frontend (Vue 3 + Tailwind CSS)

### 5.1 API Client Virtual Labs (`frontend/src/api/client.js`)

Potongan objek `api.content` yang berkomunikasi dengan endpoint Virtual Labs backend:

```javascript
    getLab(materialUuid) {
      return request(`/content/materials/${materialUuid}/lab`)
    },
    getLabByUuid(labUuid) {
      return request(`/content/labs/${labUuid}`)
    },
    listLabs(status = null) {
      const params = new URLSearchParams()
      if (status) params.append('status', status)
      const q = params.toString()
      return request(`/content/labs${q ? `?${q}` : ''}`)
    },
    upsertLab(materialUuid, data) {
      return request(`/content/materials/${materialUuid}/lab`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })
    },
    verifyInquiry(payload) {
      return request('/content/labs/verify-inquiry', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },
    generateLabWithAI(prompt, materialUuid = null) {
      return request('/content/labs/generate-ai', {
        method: 'POST',
        body: JSON.stringify({
          teacher_prompt: prompt,
          material_uuid: materialUuid,
        }),
      })
    },
```

### 5.2 Routing Tampilan (`frontend/src/App.vue`)

KimiFun menggunakan *tab-based SPA* tanpa Vue Router. Ketika `currentTab === 'labs'`, siswa diarahkan ke `StoichiometryLab` (praktikum mandiri), sedangkan guru diarahkan ke `VirtualLabConfigView`:

```vue
        <!-- STUDENT VIEWS -->
        <template v-if="user?.role === 'student'">
          <StudentDashboard
            v-if="currentTab === 'dashboard'"
            :user="user"
            @navigate="(tab) => (currentTab = tab)"
          />

          <div v-else-if="currentTab === 'labs'" class="space-y-4">
            <div class="rounded-xl border border-line bg-surface px-4 py-3">
              <h2 class="text-sm font-semibold text-ink">Praktikum mandiri</h2>
              <p class="text-xs text-ink-muted">Latihan stoikiometri dengan perhitungan yang bisa kamu ulang tanpa risiko bahan kimia.</p>
            </div>
            <StoichiometryLab :user="user" />
          </div>
          ...
        </template>

        <!-- TEACHER / ADMIN VIEWS -->
        <template v-else>
          ...
          <VirtualLabConfigView
            v-else-if="currentTab === 'labs'"
            :user="user"
            :initial-material="selectedMaterialForLab"
          />
          ...
        </template>
```

### 5.3 Simulasi Stoikiometri Multi-Representasi (`frontend/src/views/virtual-lab/StoichiometryLab.vue`)

Komponen utama praktikum stoikiometri 5 tahap dengan animasi partikel HTML5 Canvas dan verifikasi jawaban E-LKPD ke backend.

```vue
<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { CheckCircle2, AlertCircle, RefreshCw, Send, Check, FlaskConical } from 'lucide-vue-next'
import { api } from '@/api/client'

const props = defineProps({
  material: Object,
  user: Object,
  readOnly: {
    type: Boolean,
    default: false
  }
})

// Current Stage (1 to 5)
const currentStage = ref(1)

const stages = [
  { id: 1, title: '1. Konsep Mol' },
  { id: 2, title: '2. Hukum Lavoisier' },
  { id: 3, title: '3. Penyetaraan Reaksi' },
  { id: 4, title: '4. Pereaksi Pembatas' },
  { id: 5, title: '5. Stoikiometri Larutan' }
]

// Canvas References & Animation
const canvasRef = ref(null)
let animationId = null
let particles = []

class Particle {
  constructor(type, x, y, color, size = 5) {
    const canvas = canvasRef.value
    this.type = type
    this.x = x || (canvas ? Math.random() * (canvas.width - 20) + 10 : 50)
    this.y = y || (canvas ? Math.random() * (canvas.height - 20) + 10 : 50)
    this.vx = (Math.random() - 0.5) * 1.2
    this.vy = (Math.random() - 0.5) * 1.2
    this.color = color
    this.size = size
  }

  draw(ctx) {
    ctx.beginPath()
    ctx.fillStyle = this.color
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.closePath()
  }

  update(width, height) {
    this.x += this.vx
    this.y += this.vy
    if (this.x < 10 || this.x > width - 10) this.vx *= -1
    if (this.y < 10 || this.y > height - 10) this.vy *= -1
  }
}

const startAnimation = () => {
  if (animationId) cancelAnimationFrame(animationId)
  const loop = () => {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext ? canvas.getContext('2d') : null
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    particles.forEach(p => {
      p.update(canvas.width, canvas.height)
      p.draw(ctx)
    })
    animationId = requestAnimationFrame(loop)
  }
  loop()
}

// Stage 1 State
const s1Mass = ref(56)
const s1Answer = ref('')

// Stage 2 State
const s2System = ref('closed')
const s2FinalMass = ref(100.0)
const s2Answer = ref('')
const s2HasRun = ref(false)

// Stage 3 State
const s3CoefA = ref(1)
const s3CoefB = ref(1)
const s3CoefC = ref(1)

// Stage 4 State
const s4H2 = ref(4)
const s4O2 = ref(2)
const s4HasRun = ref(false)
const s4Mrs = ref({ rH2: '-', rO2: '-', rH2O: '-', sH2: '-', sO2: '-', sH2O: '-' })
const s4Limiting = ref('')
const s4WaterHeight = ref(0)
const s4Answer = ref('H2')

// Stage 5 State
const s5Vol = ref(20)
const s5HasRun = ref(false)
const s5PptHeight = ref(0)
const s5Answer = ref('')

// Verification State from Backend
const verifying = ref(false)
const verificationResult = ref(null)

const selectStage = (stageId) => {
  currentStage.value = stageId
  verificationResult.value = null
  initStage(stageId)
}

const initStage = (stageId) => {
  particles = []
  const canvas = canvasRef.value
  if (canvas) {
    canvas.width = canvas.parentElement.clientWidth || 300
    canvas.height = 200
  }

  if (stageId === 1) {
    const moles = s1Mass.value / 56
    for (let i = 0; i < Math.round(moles * 10); i++) {
      particles.push(new Particle('Fe', null, null, '#475569', 5))
    }
  } else if (stageId === 2) {
    s2HasRun.value = false
    s2FinalMass.value = 100.0
    for (let i = 0; i < 12; i++) {
      particles.push(new Particle('Reactant', null, null, '#2563EB', 5))
    }
  } else if (stageId === 3) {
    updateStage3Particles()
  } else if (stageId === 4) {
    s4HasRun.value = false
    s4WaterHeight.value = 0
    s4Mrs.value = { rH2: '-', rO2: '-', rH2O: '-', sH2: '-', sO2: '-', sH2O: '-' }
    s4Limiting.value = ''
    updateStage4Particles()
  } else if (stageId === 5) {
    s5HasRun.value = false
    s5PptHeight.value = 0
    for (let i = 0; i < 8; i++) particles.push(new Particle('Pb', null, null, '#D97706', 6))
    for (let i = 0; i < 12; i++) particles.push(new Particle('I', null, null, '#2563EB', 4))
  }
}

// Stage 1 Actions
watch(s1Mass, (newVal) => {
  if (currentStage.value !== 1) return
  const moles = newVal / 56
  particles = []
  for (let i = 0; i < Math.round(moles * 10); i++) {
    particles.push(new Particle('Fe', null, null, '#475569', 5))
  }
})

// Stage 2 Actions
const runStage2 = () => {
  s2HasRun.value = true
  const isClosed = s2System.value === 'closed'
  s2FinalMass.value = isClosed ? 100.0 : 92.5
  particles = []
  const count = isClosed ? 12 : 6
  for (let i = 0; i < count; i++) {
    particles.push(new Particle('Product', null, null, '#D97706', 5))
  }
}

// Stage 3 Actions
const updateStage3Particles = () => {
  particles = []
  for (let i = 0; i < s3CoefA.value * 2; i++) particles.push(new Particle('N', null, null, '#2563EB', 5))
  for (let i = 0; i < s3CoefB.value * 2; i++) particles.push(new Particle('H', null, null, '#94A3B8', 4))
}
watch([s3CoefA, s3CoefB, s3CoefC], () => {
  if (currentStage.value === 3) updateStage3Particles()
})

// Stage 4 Actions
const updateStage4Particles = () => {
  particles = []
  for (let i = 0; i < s4H2.value; i++) particles.push(new Particle('H2', null, null, '#2563EB', 5))
  for (let i = 0; i < s4O2.value; i++) particles.push(new Particle('O2', null, null, '#DC2626', 6))
}
watch([s4H2, s4O2], () => {
  if (currentStage.value === 4 && !s4HasRun.value) updateStage4Particles()
})

const runStage4 = () => {
  s4HasRun.value = true
  const h2 = s4H2.value
  const o2 = s4O2.value

  const ratioH2 = h2 / 2
  const ratioO2 = o2 / 1
  const isEquivalent = Math.abs(ratioH2 - ratioO2) < 1e-6

  const rH2 = (ratioH2 <= ratioO2) ? h2 : o2 * 2
  const rO2 = (ratioH2 <= ratioO2) ? h2 / 2 : o2
  const rH2O = rH2

  s4Mrs.value = {
    rH2: `-${rH2}`,
    rO2: `-${rO2}`,
    rH2O: `+${rH2O}`,
    sH2: h2 - rH2,
    sO2: o2 - rO2,
    sH2O: rH2O
  }

  s4Limiting.value = isEquivalent
    ? 'Keduanya Habis (Ekuivalen)'
    : (ratioH2 < ratioO2 ? 'Gas H₂' : 'Gas O₂')
  s4WaterHeight.value = Math.min((rH2O / 10) * 100, 85)

  particles = []
  for (let i = 0; i < h2 - rH2; i++) particles.push(new Particle('H2', null, null, '#2563EB', 5))
  for (let i = 0; i < o2 - rO2; i++) particles.push(new Particle('O2', null, null, '#DC2626', 6))
  for (let i = 0; i < rH2O; i++) particles.push(new Particle('H2O', null, null, '#7C3AED', 5))
}

// Stage 5 Actions
watch(s5Vol, () => {
  if (currentStage.value === 5 && !s5HasRun.value) {
    s5PptHeight.value = 0
  }
})

const runStage5 = () => {
  s5HasRun.value = true
  s5PptHeight.value = Math.min(s5Vol.value * 0.8, 45)
  const canvas = canvasRef.value
  particles = []
  for (let i = 0; i < 15; i++) {
    const p = new Particle(
      'PbI2',
      canvas ? canvas.width / 2 + (Math.random() * 80 - 40) : 100,
      canvas ? canvas.height - 20 : 150,
      '#D97706',
      5
    )
    p.vx = 0
    p.vy = 0
    particles.push(p)
  }
}

// Backend verification
const verifyAnswer = async () => {
  verifying.value = true
  verificationResult.value = null

  let payload = { stage: currentStage.value, user_answer: null, inputs: {} }

  if (currentStage.value === 1) {
    payload.user_answer = parseFloat(s1Answer.value) || 0
    payload.inputs = { mass: s1Mass.value, ar: 56 }
  } else if (currentStage.value === 2) {
    payload.user_answer = s2Answer.value
    payload.inputs = { system: s2System.value }
  } else if (currentStage.value === 3) {
    payload.user_answer = { a: s3CoefA.value, b: s3CoefB.value, c: s3CoefC.value }
    payload.inputs = { equation: 'N2 + H2 -> NH3' }
  } else if (currentStage.value === 4) {
    payload.user_answer = s4Answer.value
    payload.inputs = { h2: s4H2.value, o2: s4O2.value }
  } else if (currentStage.value === 5) {
    payload.user_answer = parseFloat(s5Answer.value) || 0
    payload.inputs = { vol_ml: s5Vol.value, molarity: 0.1, mr: 461 }
  }

  try {
    const res = await api.content.verifyInquiry(payload)
    verificationResult.value = res
  } catch (err) {
    verificationResult.value = {
      is_correct: false,
      explanation: 'Gagal menghubungi server: ' + err.message
    }
  } finally {
    verifying.value = false
  }
}

onMounted(() => {
  initStage(1)
  startAnimation()
})

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
})
</script>

<template>
  <div class="space-y-5">
    <!-- Stage tabs: current step marked by rule and weight -->
    <div class="flex items-center gap-1 overflow-x-auto border-b border-line pb-0 no-scrollbar" role="tablist" aria-label="Tahap praktikum">
      <button
        v-for="s in stages"
        :key="s.id"
        type="button"
        role="tab"
        :aria-selected="currentStage === s.id"
        @click="selectStage(s.id)"
        class="-mb-px min-h-[44px] whitespace-nowrap border-b-2 px-3 text-xs transition-colors"
        :class="
          currentStage === s.id
            ? 'border-accent font-semibold text-ink'
            : 'border-transparent font-medium text-ink-muted hover:text-ink'
        "
      >
        {{ s.title }}
      </button>
    </div>

    <!-- 3 Windows Multi-Representation Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      
      <!-- WINDOW 1: MAKROSKOPIK -->
      <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between min-h-[360px]">
        <div>
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <span class="text-xs font-bold text-slate-900">1. Jendela Makroskopik</span>
            <span class="text-[11px] font-medium text-ink-muted bg-sunken px-2 py-0.5 rounded-sm">Fenomena</span>
          </div>

          <div class="h-48 bg-slate-50 rounded-xl border border-slate-100 flex flex-col items-center justify-center p-4 relative">
            <!-- Stage 1 Macro -->
            <div v-if="currentStage === 1" class="flex flex-col items-center gap-3">
              <div class="w-14 h-14 rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-700 font-bold text-base shadow-2xs">
                Fe
              </div>
              <div class="bg-white border border-slate-200 px-3 py-1 rounded-md font-mono text-slate-800 font-bold text-sm shadow-2xs">
                {{ s1Mass.toFixed(2) }} g
              </div>
            </div>

            <!-- Stage 2 Macro -->
            <div v-else-if="currentStage === 2" class="flex flex-col items-center gap-3">
              <div class="w-20 h-24 border-2 border-t-0 border-slate-400 rounded-b-xl relative bg-white flex items-center justify-center">
                <span class="text-[11px] font-medium text-slate-600">
                  {{ s2System === 'closed' ? 'Tertutup' : 'Terbuka' }}
                </span>
              </div>
              <div class="bg-white border border-slate-200 px-3 py-1 rounded-md font-mono text-slate-800 font-bold text-sm shadow-2xs">
                {{ s2FinalMass.toFixed(2) }} g
              </div>
            </div>

            <!-- Stage 3 Macro -->
            <div v-else-if="currentStage === 3" class="text-center space-y-2">
              <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-accent-50">
                <FlaskConical class="h-5 w-5 text-accent" aria-hidden="true" />
              </div>
              <p class="text-xs font-semibold text-slate-800">Sintesis Gas Amonia</p>
              <p class="text-[11px] text-slate-500 font-mono">N₂ + 3H₂ ⇌ 2NH₃</p>
            </div>

            <!-- Stage 4 Macro -->
            <div v-else-if="currentStage === 4" class="flex flex-col items-center gap-2">
              <div class="w-20 h-28 border-2 border-t-0 border-slate-400 rounded-b-xl relative bg-white overflow-hidden">
                <div
                  class="absolute bottom-0 w-full bg-blue-100 border-t border-blue-300 transition-all duration-500"
                  :style="{ height: s4WaterHeight + '%' }"
                ></div>
              </div>
              <span class="text-[11px] text-slate-500">Volume H₂O terbentuk</span>
            </div>

            <!-- Stage 5 Macro -->
            <div v-else-if="currentStage === 5" class="flex flex-col items-center gap-2">
              <div class="w-20 h-28 border-2 border-t-0 border-slate-400 rounded-b-xl relative bg-white overflow-hidden">
                <div
                  class="absolute bottom-0 w-full bg-amber-200 border-t border-amber-400 transition-all duration-700"
                  :style="{ height: s5PptHeight + '%' }"
                ></div>
              </div>
              <span class="text-[11px] text-slate-600 font-medium">Endapan Kuning PbI₂</span>
            </div>
          </div>
        </div>

        <p class="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100 leading-relaxed">
          <span v-if="currentStage === 1">Pengukuran massa padatan logam Besi pada neraca analitis.</span>
          <span v-else-if="currentStage === 2">Reaksi CaCO₃ + 2HCl pada sistem terbuka atau tertutup.</span>
          <span v-else-if="currentStage === 3">Reaksi kesetimbangan gas pembentukan amonia.</span>
          <span v-else-if="currentStage === 4">Reaksi pembentukan air dengan pereaksi pembatas.</span>
          <span v-else-if="currentStage === 5">Reaksi pengendapan PbI₂ dari larutan KI dan Pb(NO₃)₂.</span>
        </p>
      </div>

      <!-- WINDOW 2: SUBMIKROSKOPIK -->
      <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between min-h-[360px]">
        <div>
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <span class="text-xs font-bold text-slate-900">2. Jendela Submikroskopik</span>
            <span class="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">Partikel</span>
          </div>

          <div class="h-48 bg-slate-50 rounded-xl border border-slate-100 p-2 flex items-center justify-center">
            <canvas ref="canvasRef" class="w-full h-full bg-white rounded-lg border border-slate-200 block"></canvas>
          </div>
        </div>

        <p class="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100 leading-relaxed">
          <span v-if="currentStage === 1">Jumlah partikel atom Fe bertambah seiring peningkatan massa dan mol.</span>
          <span v-else-if="currentStage === 2">Pergerakan molekul pereaksi dan produk dalam wadah.</span>
          <span v-else-if="currentStage === 3">Atom Nitrogen (Biru) dan Hidrogen (Abu-abu).</span>
          <span v-else-if="currentStage === 4">Molekul H₂ (Biru), O₂ (Merah), dan H₂O (Ungu).</span>
          <span v-else-if="currentStage === 5">Kation Pb²⁺ dan anion I⁻ membentuk kisi endapan di dasar wadah.</span>
        </p>
      </div>

      <!-- WINDOW 3: SIMBOLIK & TUGAS E-LKPD -->
      <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between min-h-[360px] space-y-4">
        <div>
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <span class="text-xs font-bold text-slate-900">3. Jendela Simbolik & Latihan</span>
            <span class="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">Rumus</span>
          </div>

          <!-- Formula Text Box -->
          <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-center font-mono text-xs font-semibold text-slate-800 mb-3">
            <span v-if="currentStage === 1">n = m / Ar &nbsp;|&nbsp; N = n × 6.02 × 10²³</span>
            <span v-else-if="currentStage === 2">CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)</span>
            <span v-else-if="currentStage === 3">{{ s3CoefA }}N₂ + {{ s3CoefB }}H₂ ⇌ {{ s3CoefC }}NH₃</span>
            <span v-else-if="currentStage === 4">2H₂ (g) + O₂ (g) → 2H₂O (g)</span>
            <span v-else-if="currentStage === 5">Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃</span>
          </div>

          <!-- Interactive Controls -->
          <div class="space-y-3">
            <!-- Stage 1 -->
            <div v-if="currentStage === 1" class="space-y-1.5">
              <div class="flex justify-between text-xs text-slate-600 font-medium">
                <span>Massa Besi (Fe):</span>
                <span class="font-bold text-slate-900">{{ s1Mass }} Gram</span>
              </div>
              <input
                type="range"
                min="14"
                max="112"
                step="14"
                v-model.number="s1Mass"
                class="w-full accent-chemist-primary cursor-pointer"
              />
            </div>

            <!-- Stage 2 -->
            <div v-else-if="currentStage === 2" class="space-y-2">
              <label class="block text-xs text-slate-600 font-medium">Sistem Wadah Reaksi:</label>
              <select
                v-model="s2System"
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
              >
                <option value="closed">Wadah Tertutup</option>
                <option value="open">Wadah Terbuka</option>
              </select>
              <button
                @click="runStage2"
                class="w-full py-2 bg-chemist-dark hover:bg-slate-900 rounded-xl text-xs font-semibold text-white transition-all shadow-2xs"
              >
                Jalankan Reaksi
              </button>
            </div>

            <!-- Stage 3 -->
            <div v-else-if="currentStage === 3" class="space-y-2">
              <label class="block text-xs text-slate-600 font-medium">Koefisien Reaksi:</label>
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="text-[10px] text-slate-400 block mb-1">Koef a(N₂)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    v-model.number="s3CoefA"
                    class="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs text-center font-bold text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label class="text-[10px] text-slate-400 block mb-1">Koef b(H₂)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    v-model.number="s3CoefB"
                    class="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs text-center font-bold text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label class="text-[10px] text-slate-400 block mb-1">Koef c(NH₃)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    v-model.number="s3CoefC"
                    class="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs text-center font-bold text-slate-800 outline-none"
                  />
                </div>
              </div>
            </div>

            <!-- Stage 4 -->
            <div v-else-if="currentStage === 4" class="space-y-2">
              <div class="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div class="flex justify-between text-slate-600 mb-1">
                    <span>H₂:</span>
                    <span class="font-bold text-slate-900">{{ s4H2 }} mol</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="10"
                    step="2"
                    v-model.number="s4H2"
                    class="w-full accent-chemist-primary cursor-pointer"
                  />
                </div>
                <div>
                  <div class="flex justify-between text-slate-600 mb-1">
                    <span>O₂:</span>
                    <span class="font-bold text-slate-900">{{ s4O2 }} mol</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    v-model.number="s4O2"
                    class="w-full accent-chemist-primary cursor-pointer"
                  />
                </div>
              </div>

              <button
                @click="runStage4"
                class="w-full py-1.5 bg-chemist-dark hover:bg-slate-900 rounded-xl text-xs font-semibold text-white transition-all shadow-2xs"
              >
                Hitung Tabel M-R-S
              </button>

              <table v-if="s4HasRun" class="w-full text-[11px] text-center border-collapse mt-2 border border-slate-200 rounded-lg overflow-hidden">
                <thead class="bg-slate-50 text-slate-700">
                  <tr>
                    <th class="p-1 border border-slate-200">Tahap</th>
                    <th class="p-1 border border-slate-200">2H₂</th>
                    <th class="p-1 border border-slate-200">O₂</th>
                    <th class="p-1 border border-slate-200">2H₂O</th>
                  </tr>
                </thead>
                <tbody class="text-slate-600">
                  <tr>
                    <td class="p-1 border border-slate-200 font-medium">M</td>
                    <td class="p-1 border border-slate-200">{{ s4H2 }}</td>
                    <td class="p-1 border border-slate-200">{{ s4O2 }}</td>
                    <td class="p-1 border border-slate-200">0</td>
                  </tr>
                  <tr>
                    <td class="p-1 border border-slate-200 font-medium">R</td>
                    <td class="p-1 border border-slate-200">{{ s4Mrs.rH2 }}</td>
                    <td class="p-1 border border-slate-200">{{ s4Mrs.rO2 }}</td>
                    <td class="p-1 border border-slate-200">{{ s4Mrs.rH2O }}</td>
                  </tr>
                  <tr class="font-bold text-slate-900 bg-slate-50/50">
                    <td class="p-1 border border-slate-200">S</td>
                    <td class="p-1 border border-slate-200">{{ s4Mrs.sH2 }}</td>
                    <td class="p-1 border border-slate-200">{{ s4Mrs.sO2 }}</td>
                    <td class="p-1 border border-slate-200">{{ s4Mrs.sH2O }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Stage 5 -->
            <div v-else-if="currentStage === 5" class="space-y-2">
              <div class="flex justify-between text-xs text-slate-600 font-medium">
                <span>Volume KI (0.1 M):</span>
                <span class="font-bold text-slate-900">{{ s5Vol }} mL</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                step="10"
                v-model.number="s5Vol"
                class="w-full accent-chemist-primary cursor-pointer"
              />
              <button
                @click="runStage5"
                class="w-full py-2 bg-chemist-dark hover:bg-slate-900 rounded-xl text-xs font-semibold text-white transition-all shadow-2xs"
              >
                Reaksikan Larutan
              </button>
            </div>
          </div>
        </div>

        <!-- Inquiry Question Section -->
        <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-2">
          <div class="text-xs font-bold text-slate-800">
            Pertanyaan Siswa:
          </div>

          <p class="text-xs text-slate-600 leading-relaxed">
            <span v-if="currentStage === 1">
              Berapa jumlah mol (n) jika massa Fe = <b>{{ s1Mass }}</b> gram? (Ar Fe = 56)
            </span>
            <span v-else-if="currentStage === 2">
              Apakah massa sistem terukur tetap sama pada wadah terbuka?
            </span>
            <span v-else-if="currentStage === 3">
              Tentukan rasio koefisien bulat (a, b, c) agar reaksi amonia setara!
            </span>
            <span v-else-if="currentStage === 4">
              Dari kondisi mula-mula di atas, senyawa manakah yang menjadi <b>Pereaksi Pembatas</b>?
            </span>
            <span v-else-if="currentStage === 5">
              Hitung massa endapan teoritis PbI₂ (Mr=461) dari <b>{{ s5Vol }} mL</b> larutan KI 0.1 M!
            </span>
          </p>

          <div class="space-y-2">
            <input
              v-if="currentStage === 1"
              type="number"
              step="0.01"
              v-model="s1Answer"
              placeholder="Nilai mol..."
              class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 outline-none"
            />
            <select
              v-else-if="currentStage === 2"
              v-model="s2Answer"
              class="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 outline-none"
            >
              <option value="">-- Pilih Jawaban --</option>
              <option value="false">Tidak, massa berkurang karena gas lepas</option>
              <option value="true">Ya, massa selalu tetap di segala wadah</option>
            </select>
            <div v-else-if="currentStage === 3" class="text-xs text-slate-400 py-1">
              Atur koefisien a, b, c di atas lalu periksa.
            </div>
            <select
              v-else-if="currentStage === 4"
              v-model="s4Answer"
              class="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 outline-none"
            >
              <option value="H2">Gas H₂</option>
              <option value="O2">Gas O₂</option>
            </select>
            <input
              v-else-if="currentStage === 5"
              type="number"
              step="0.001"
              v-model="s5Answer"
              placeholder="Massa (gram)..."
              class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 outline-none"
            />

            <button
              @click="verifyAnswer"
              :disabled="verifying"
              class="w-full py-2 bg-chemist-primary hover:bg-blue-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-2xs"
            >
              <RefreshCw v-if="verifying" class="w-3.5 h-3.5 animate-spin" />
              <Check v-else class="w-3.5 h-3.5" />
              <span>Periksa Jawaban</span>
            </button>
          </div>

          <!-- Feedback Banner -->
          <div
            v-if="verificationResult"
            :class="[
              'p-2.5 rounded-lg text-xs font-medium border flex items-start gap-2 mt-2 leading-relaxed',
              verificationResult.is_correct
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            ]"
          >
            <CheckCircle2 v-if="verificationResult.is_correct" class="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <AlertCircle v-else class="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <div>
              {{ verificationResult.explanation }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
```

### 5.4 Konfigurasi Lab Guru & AI Generator (`frontend/src/views/teacher/VirtualLabConfigView.vue`)

Halaman khusus guru untuk memilih materi, meng-generate parameter simulasi dengan AI, mengedit parameter titrasi, melihat pratinjau simulasi secara langsung, dan menyimpan konfigurasi ke database.

```vue
<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { FlaskConical, Check, Play, Save, RefreshCw, AlertCircle, Layers } from 'lucide-vue-next'
import { api } from '@/api/client'
import StoichiometryLab from '@/views/virtual-lab/StoichiometryLab.vue'

const props = defineProps({
  initialMaterial: Object,
  user: Object
})

const classes = ref([])
const selectedClassId = ref(null)
const materialsList = ref([])
const selectedMaterial = ref(null)

const activeLabTab = ref('stoichiometry') // 'stoichiometry' | 'titration'
const loading = ref(false)
const saving = ref(false)
const saveSuccess = ref(false)

// AI Lab Generator State
const aiPromptInput = ref('')
const isGeneratingAI = ref(false)
const aiError = ref('')
const aiSuccessMsg = ref('')

// Virtual Lab Form State
const labStatus = ref('ready')
const aiPromptHistory = ref('')
const config = ref({
  lab_title: 'Simulasi Reaksi Asam Basa',
  solution_name: 'HCl (Asam Klorida)',
  solution_molarity: 0.1,
  titrant_name: 'NaOH (Natrium Hidroksida)',
  titrant_molarity: 0.1,
  indicator_type: 'Phenolphthalein (PP)',
  color_start: '#F8FAFC',
  color_end: '#F472B6', // Pink titration
  max_volume_ml: 50,
  reaction_type: 'neutralization'
})

// Interactive Preview Simulation in Beaker
const currentVolume = ref(15)
const isSimulating = ref(false)

const eqVolume = computed(() => {
  const m1 = config.value.solution_molarity || 0.1
  const m2 = config.value.titrant_molarity || 0.1
  const v1 = 25 // 25 mL analit di erlenmeyer
  return +((m1 * v1) / (m2 || 1)).toFixed(1)
})

const liquidColor = computed(() => {
  if (currentVolume.value >= eqVolume.value) {
    return config.value.color_end || 'rgba(244, 114, 182, 0.8)'
  }
  return config.value.color_start || 'rgba(224, 242, 254, 0.5)'
})

const phValue = computed(() => {
  const eq = eqVolume.value || 25
  if (currentVolume.value < eq) {
    const diff = (eq - currentVolume.value) / eq
    return (1.0 + (1 - diff) * 6.0).toFixed(1)
  } else if (Math.abs(currentVolume.value - eq) < 0.2) {
    return '7.0'
  } else {
    const diff = (currentVolume.value - eq) / (config.value.max_volume_ml || 50)
    return Math.min(14.0, +(7.0 + diff * 7.0)).toFixed(1)
  }
})

const loadClassesAndMaterials = async () => {
  loading.value = true
  try {
    const allMats = []
    
    // 1. Fetch from modules across grades
    for (const lvl of ['X', 'XI', 'XII']) {
      try {
        const mods = await api.content.listModulesByGrade(lvl)
        for (const m of mods || []) {
          const mats = await api.content.listMaterials(m.id)
          allMats.push(...(mats || []))
        }
      } catch (e) {}
    }

    // 2. Fetch classes if any
    try {
      const cls = await api.classes.list(null, true)
      classes.value = cls || []
      for (const c of classes.value) {
        try {
          const mods = await api.content.listModules(c.id)
          for (const m of mods || []) {
            const mats = await api.content.listMaterials(m.id)
            allMats.push(...(mats || []))
          }
        } catch (e) {}
      }
    } catch (e) {}

    // Deduplicate
    const unique = []
    const seen = new Set()
    for (const m of allMats) {
      if (!seen.has(m.uuid)) {
        seen.add(m.uuid)
        unique.push(m)
      }
    }

    if (props.initialMaterial && !seen.has(props.initialMaterial.uuid)) {
      unique.unshift(props.initialMaterial)
    }

    materialsList.value = unique

    if (props.initialMaterial) {
      const found = unique.find(m => m.uuid === props.initialMaterial.uuid) || props.initialMaterial
      await selectMaterial(found)
      activeLabTab.value = 'titration'
    } else if (unique.length > 0) {
      await selectMaterial(unique[0])
    }
  } catch (err) {
    console.error('Gagal mengambil data:', err)
  } finally {
    loading.value = false
  }
}

const selectMaterial = async (mat) => {
  if (!mat) return
  selectedMaterial.value = mat
  aiPromptInput.value = mat.title ? `Praktikum reaksi dan simulasi untuk ${mat.title}` : ''
  try {
    const lab = await api.content.getLab(mat.uuid)
    if (lab) {
      labStatus.value = lab.status || 'ready'
      aiPromptHistory.value = lab.ai_prompt_history || ''
      if (lab.config_data && Object.keys(lab.config_data).length > 0) {
        config.value = { ...config.value, ...lab.config_data }
      }
    }
  } catch (err) {
    // If not found, prepare ready-to-save custom lab for this material
    labStatus.value = 'ready'
    config.value.lab_title = `Simulasi Praktikum: ${mat.title}`
  }
}

watch(() => props.initialMaterial, async (newMat) => {
  if (newMat) {
    if (!materialsList.value.some(m => m.uuid === newMat.uuid)) {
      materialsList.value.unshift(newMat)
    }
    await selectMaterial(newMat)
    activeLabTab.value = 'titration'
  }
}, { immediate: true })

const saveLabConfig = async () => {
  if (!selectedMaterial.value) return
  saving.value = true
  saveSuccess.value = false
  try {
    await api.content.upsertLab(selectedMaterial.value.uuid, {
      material_id: selectedMaterial.value.id,
      ai_prompt_history: aiPromptHistory.value,
      config_data: config.value,
      status: labStatus.value || 'ready'
    })
    saveSuccess.value = true
    setTimeout(() => (saveSuccess.value = false), 4000)
  } catch (err) {
    alert('Gagal menyimpan konfigurasi lab: ' + err.message)
  } finally {
    saving.value = false
  }
}

const handleGenerateLabAI = async () => {
  if (!aiPromptInput.value.trim()) return
  isGeneratingAI.value = true
  aiError.value = ''
  aiSuccessMsg.value = ''

  try {
    const res = await api.content.generateLabWithAI(
      aiPromptInput.value.trim(),
      selectedMaterial.value?.uuid
    )
    if (res && res.config_data) {
      config.value = { ...config.value, ...res.config_data }
      aiPromptHistory.value = res.ai_prompt_history || aiPromptInput.value
      aiSuccessMsg.value = 'Parameter lab berhasil di-generate AI!'
      setTimeout(() => (aiSuccessMsg.value = ''), 4000)
    }
  } catch (err) {
    aiError.value = err.message || 'Gagal generate lab dengan AI.'
  } finally {
    isGeneratingAI.value = false
  }
}

const toggleTitration = () => {
  isSimulating.value = !isSimulating.value
  if (isSimulating.value) {
    const interval = setInterval(() => {
      if (!isSimulating.value || currentVolume.value >= 40) {
        clearInterval(interval)
        isSimulating.value = false
      } else {
        currentVolume.value += 1
      }
    }, 150)
  }
}

const resetSimulation = () => {
  isSimulating.value = false
  currentVolume.value = 10
}

onMounted(() => {
  loadClassesAndMaterials()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <header class="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-ink">Lab virtual</h1>
        <p class="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Atur parameter reaksi yang akan dijalankan siswa di laboratorium maya. Setiap lab terikat pada satu materi.
        </p>
      </div>

      <div class="flex items-center gap-2 self-start sm:self-auto">
        <label for="lab-material-select" class="whitespace-nowrap text-xs font-semibold text-ink-soft">Materi</label>
        <select
          v-if="materialsList.length > 0"
          id="lab-material-select"
          :value="selectedMaterial?.uuid"
          @change="(e) => selectMaterial(materialsList.find(m => m.uuid === e.target.value))"
          class="max-w-xs truncate rounded-md border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink outline-none transition-colors focus:border-accent"
        >
          <option v-for="m in materialsList" :key="m.uuid" :value="m.uuid">{{ m.title }}</option>
        </select>
        <span v-else class="text-xs italic text-ink-faint">Belum ada materi</span>
      </div>
    </header>

    <!-- Engine selector: two labs, one live at a time -->
    <div class="flex flex-wrap items-center gap-1 border-b border-line" role="tablist" aria-label="Jenis lab virtual">
      <button
        type="button"
        role="tab"
        :aria-selected="activeLabTab === 'stoichiometry'"
        @click="activeLabTab = 'stoichiometry'"
        class="-mb-px flex min-h-[44px] items-center gap-2 border-b-2 px-3 text-xs transition-colors"
        :class="activeLabTab === 'stoichiometry' ? 'border-accent font-semibold text-ink' : 'border-transparent font-medium text-ink-muted hover:text-ink'"
      >
        <Layers class="h-4 w-4" :class="activeLabTab === 'stoichiometry' ? 'text-accent' : 'text-ink-faint'" aria-hidden="true" />
        Stoikiometri (e-LKPD)
      </button>

      <button
        type="button"
        role="tab"
        :aria-selected="activeLabTab === 'titration'"
        @click="activeLabTab = 'titration'"
        class="-mb-px flex min-h-[44px] items-center gap-2 border-b-2 px-3 text-xs transition-colors"
        :class="activeLabTab === 'titration' ? 'border-accent font-semibold text-ink' : 'border-transparent font-medium text-ink-muted hover:text-ink'"
      >
        <FlaskConical class="h-4 w-4" :class="activeLabTab === 'titration' ? 'text-accent' : 'text-ink-faint'" aria-hidden="true" />
        Titrasi asam-basa
      </button>
    </div>

    <!-- Active View 1: Stoichiometry Lab -->
    <div v-if="activeLabTab === 'stoichiometry'">
      <StoichiometryLab :material="selectedMaterial" :user="user" />
    </div>

    <!-- Active View 2: Titration Lab Config -->
    <div v-else-if="activeLabTab === 'titration'">
      <div v-if="materialsList.length === 0" class="space-y-3 rounded-xl border border-line bg-surface p-10 text-center">
        <FlaskConical class="mx-auto h-10 w-10 text-ink-faint" aria-hidden="true" />
        <h2 class="text-sm font-semibold text-ink">Belum ada materi</h2>
        <p class="mx-auto max-w-md text-xs leading-relaxed text-ink-muted">
          Lab virtual menempel pada satu materi. Buat materi di menu Modul belajar dulu, lalu kembali ke sini.
        </p>
      </div>

      <!-- Workspace Grid: Parameter Form on Left, Interactive Simulation Canvas on Right -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left: Form Parameters (6 Cols) -->
        <div class="lg:col-span-6 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-5">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 class="text-sm font-bold text-slate-900">Parameter Eksperimen</h4>
              <p class="text-xs text-slate-400">Untuk materi: <span class="font-semibold text-slate-700">{{ selectedMaterial?.title }}</span></p>
            </div>

            <select 
              v-model="labStatus"
              :aria-label="'Status lab untuk ' + (selectedMaterial?.title || 'materi ini')"
              class="rounded-md border px-2.5 py-1 text-xs font-semibold outline-none transition-colors"
              :class="labStatus === 'ready' ? 'border-success-200 bg-success-50 text-success-700' : 'border-warning-200 bg-warning-50 text-warning-700'"
            >
              <option value="ready">Siap dipakai siswa</option>
              <option value="draft">Masih draf</option>
            </select>
          </div>

          <!-- AI Generator Assistant Box -->
          <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 text-xs font-semibold text-ink">
                Parameter simulasi otomatis
              </span>
            </div>
            <div class="flex gap-2">
              <input 
                v-model="aiPromptInput"
                type="text"
                placeholder="Ketik topik simulasi, cth: Titrasi cuka dapur dengan NaOH 0.1M..."
                @keyup.enter="handleGenerateLabAI"
                class="flex-1 bg-white border border-slate-200 focus:border-chemist-primary rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
              />
              <button 
                @click="handleGenerateLabAI"
                :disabled="isGeneratingAI || !aiPromptInput.trim()"
                class="bg-chemist-dark hover:bg-slate-900 disabled:opacity-50 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs shrink-0"
              >
                <RefreshCw v-if="isGeneratingAI" class="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{{ isGeneratingAI ? 'Memproses' : 'Generate' }}</span>
              </button>
            </div>
            <p v-if="aiSuccessMsg" class="text-[11px] text-emerald-600 font-semibold">{{ aiSuccessMsg }}</p>
            <p v-if="aiError" class="text-[11px] text-rose-600 font-semibold">{{ aiError }}</p>
          </div>

          <div class="space-y-4 text-xs">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Nama Judul Simulasi</label>
              <input v-model="config.lab_title" type="text" class="w-full bg-slate-50 focus:bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 focus:border-chemist-primary outline-none" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Larutan Analit (Di Erlenmeyer)</label>
                <input v-model="config.solution_name" type="text" class="w-full bg-slate-50 focus:bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 outline-none font-semibold" />
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Konsentrasi Analit (M)</label>
                <input v-model.number="config.solution_molarity" type="number" step="0.01" class="w-full bg-slate-50 focus:bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 outline-none" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Larutan Titran (Di Buret)</label>
                <input v-model="config.titrant_name" type="text" class="w-full bg-slate-50 focus:bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 outline-none font-semibold" />
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Konsentrasi Titran (M)</label>
                <input v-model.number="config.titrant_molarity" type="number" step="0.01" class="w-full bg-slate-50 focus:bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 outline-none" />
              </div>
            </div>

            <div>
              <label class="block font-bold text-slate-700 mb-1">Indikator Perubahan Warna</label>
              <input v-model="config.indicator_type" type="text" class="w-full bg-slate-50 focus:bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 outline-none" />
            </div>

            <div>
              <label class="block font-bold text-slate-700 mb-1">Catatan Panduan Praktikum Siswa</label>
              <textarea v-model="aiPromptHistory" rows="3" placeholder="Instruksi untuk siswa..." class="w-full bg-slate-50 focus:bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 outline-none"></textarea>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span v-if="saveSuccess" class="text-xs text-emerald-600 font-bold flex items-center gap-1">
              <Check class="w-4 h-4" />
              <span>Tersimpan di database!</span>
            </span>
            <span v-else class="text-xs text-slate-400">Siap diterapkan ke dashboard siswa</span>

            <button 
              @click="saveLabConfig"
              :disabled="saving"
              class="inline-flex items-center gap-2 bg-chemist-dark hover:bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              <Save class="w-4 h-4 text-emerald-400" />
              <span>{{ saving ? 'Menyimpan...' : 'Simpan & Publikasikan ke Siswa' }}</span>
            </button>
          </div>
        </div>

        <!-- Right: Live Interactive Simulation Preview (6 Cols) -->
        <div class="lg:col-span-6 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-5">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 class="text-sm font-bold text-slate-900">Pratinjau Simulasi Interaktif</h4>
              <p class="text-xs text-slate-400">Tampilan langsung apa yang akan dieksekusi siswa.</p>
            </div>
            <button @click="resetSimulation" class="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100" title="Reset Percobaan">
              <RefreshCw class="w-4 h-4" />
            </button>
          </div>

          <!-- Beaker & Titration Canvas -->
          <div class="h-64 bg-slate-50 rounded-2xl border border-slate-100 relative flex items-center justify-center overflow-hidden">
            <div class="absolute left-1/2 top-2 h-16 w-3 -translate-x-1/2 rounded-b-sm bg-slate-300" aria-hidden="true"></div>
            <div class="w-36 h-44 relative flex flex-col items-center justify-end">
              <div class="w-10 h-14 border-l-2 border-r-2 border-slate-400 bg-transparent z-10"></div>
              <div 
                class="w-36 h-30 border-2 border-slate-400 rounded-b-2xl relative overflow-hidden flex flex-col justify-end p-1 transition-colors duration-500"
                :style="{ backgroundColor: liquidColor }"
              >
                <div 
                  class="w-full rounded-b-xl transition-all duration-300"
                  :style="{ height: `${Math.min(currentVolume * 2.2, 90)}%`, backgroundColor: liquidColor }"
                ></div>
                <div class="absolute left-2 top-4 text-[9px] font-mono text-slate-400 space-y-2">
                  <div>- 50ml</div>
                  <div>- 25ml</div>
                  <div>- 10ml</div>
                </div>
              </div>
            </div>

            <!-- Floating Telemetry Card -->
            <div class="absolute right-4 bottom-4 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-slate-200 shadow-sm text-xs space-y-1">
              <div class="flex items-center justify-between gap-3">
                <span class="text-slate-400">pH Larutan:</span>
                <span class="font-mono font-bold text-slate-900">{{ phValue }}</span>
              </div>
              <div class="flex items-center justify-between gap-3">
                <span class="text-slate-400">Titran Masuk:</span>
                <span class="font-mono font-bold text-chemist-primary">{{ currentVolume }} mL</span>
              </div>
            </div>
          </div>

          <!-- Controls for Teacher Test -->
          <div class="space-y-3">
            <div class="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Uji Kran Buret (Volume Titran):</span>
              <span class="font-mono font-bold text-slate-800">{{ currentVolume }} / 50 mL</span>
            </div>

            <input type="range" min="0" max="50" v-model.number="currentVolume" class="w-full accent-chemist-primary cursor-pointer" />

            <div class="flex items-center gap-2 pt-2">
              <button 
                @click="toggleTitration"
                class="flex-1 py-2 px-4 rounded-xl text-xs font-bold text-white transition-colors flex items-center justify-center gap-2"
                :class="isSimulating ? 'bg-rose-500 hover:bg-rose-600' : 'bg-chemist-primary hover:bg-blue-600'"
              >
                <Play class="w-3.5 h-3.5" />
                <span>{{ isSimulating ? 'Hentikan Aliran' : 'Mulai Tetes Titrasi Otomatis' }}</span>
              </button>
              <button @click="resetSimulation" class="py-2 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200">
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
```

### 5.5 Eksekusi Lab Titrasi pada Dashboard Siswa (`frontend/src/views/student/StudentDashboard.vue`)

Logika pemuatan konfigurasi lab berdasarkan materi yang dipilih siswa (`openVirtualLab`) dan kalkulasi titrasi *real-time* (`studentEqVolume`, `studentLiquidColor`, `studentPhValue`, `studentReactionStatus`):

```javascript
// Interactive Student Custom Lab State
const studentLabVolume = ref(0)
const studentIsTitrating = ref(false)
let studentTitrationTimer = null

const studentEqVolume = computed(() => {
  if (!customLabConfig.value?.config_data) return 25
  const cfg = customLabConfig.value.config_data
  const m1 = cfg.solution_molarity || 0.1
  const m2 = cfg.titrant_molarity || 0.1
  const v1 = 25
  return +((m1 * v1) / (m2 || 1)).toFixed(1)
})

const studentLiquidColor = computed(() => {
  if (!customLabConfig.value?.config_data) return 'rgba(224, 242, 254, 0.5)'
  const cfg = customLabConfig.value.config_data
  if (studentLabVolume.value >= studentEqVolume.value) {
    return cfg.color_end || 'rgba(244, 114, 182, 0.8)'
  }
  return cfg.color_start || 'rgba(224, 242, 254, 0.5)'
})

const studentPhValue = computed(() => {
  const eq = studentEqVolume.value || 25
  const maxV = customLabConfig.value?.config_data?.max_volume_ml || 50
  if (studentLabVolume.value < eq) {
    const diff = (eq - studentLabVolume.value) / eq
    return (1.0 + (1 - diff) * 6.0).toFixed(1)
  } else if (Math.abs(studentLabVolume.value - eq) < 0.2) {
    return '7.0'
  } else {
    const diff = (studentLabVolume.value - eq) / maxV
    return Math.min(14.0, +(7.0 + diff * 7.0)).toFixed(1)
  }
})

const studentReactionStatus = computed(() => {
  const eq = studentEqVolume.value || 25
  if (studentLabVolume.value < eq) return 'Asam Berlebih (Belum Netral)'
  if (Math.abs(studentLabVolume.value - eq) < 0.2) return 'Titik Ekuivalen Netral'
  return 'Basa Berlebih (Lewat Titik Akhir)'
})

const toggleStudentTitration = () => {
  studentIsTitrating.value = !studentIsTitrating.value
  if (studentIsTitrating.value) {
    studentTitrationTimer = setInterval(() => {
      const maxV = customLabConfig.value?.config_data?.max_volume_ml || 50
      if (!studentIsTitrating.value || studentLabVolume.value >= maxV) {
        clearInterval(studentTitrationTimer)
        studentIsTitrating.value = false
      } else {
        studentLabVolume.value = +(studentLabVolume.value + 0.5).toFixed(1)
      }
    }, 150)
  } else {
    clearInterval(studentTitrationTimer)
  }
}

const addStudentDrop = () => {
  const maxV = customLabConfig.value?.config_data?.max_volume_ml || 50
  if (studentLabVolume.value < maxV) {
    studentLabVolume.value = +(studentLabVolume.value + 0.5).toFixed(1)
  }
}

const resetStudentSimulation = () => {
  if (studentTitrationTimer) clearInterval(studentTitrationTimer)
  studentIsTitrating.value = false
  studentLabVolume.value = 0
}

const openVirtualLab = async (mat = null) => {
  resetStudentSimulation()
  if (mat) {
    selectedMaterial.value = mat
    try {
      const lab = await api.content.getLab(mat.uuid)
      if (lab && lab.config_data && Object.keys(lab.config_data).length > 0) {
        customLabConfig.value = lab
        labMode.value = 'custom'
      } else {
        customLabConfig.value = null
        labMode.value = 'stoichiometry'
      }
    } catch (e) {
      customLabConfig.value = null
      labMode.value = 'stoichiometry'
    }
  }
  activeTab.value = 'lab'
}
```


---

## 6. Prototipe Antarmuka Web Virtual Labs (Web View)

Berikut adalah tangkapan layar (*screenshot*) tampilan antarmuka web aktual untuk ketiga halaman utama fitur Virtual Labs pada KimiFun, sesuai dengan implementasi komponen Vue 3 pada bagian 5.

### 6.1 Halaman Lab Stoikiometri Multi-Representasi (`StoichiometryLab.vue`)

Digunakan oleh **Siswa** maupun **Guru** (tab *Stoikiometri (e-LKPD)*). Terdiri dari 5 tab tahap praktikum yang masing-masing menampilkan 3 jendela representasi kimia secara paralel (**Makroskopik**, **Submikroskopik HTML5 Canvas**, dan **Simbolik & Latihan E-LKPD**).

#### Tab 1: Konsep Mol
Slider massa `Fe` (`14–112 g`) mengubah jumlah partikel pada Canvas, nilai massa pada neraca, serta verifikasi jawaban ke `ChemistryEngine`.

![Tab 1 Stoikiometri — Konsep Mol](images/prototype_stoichiometry_stage1.png)

#### Tab 2: Hukum Lavoisier
Pilihan sistem wadah reaksi (`Wadah Tertutup` / `Wadah Terbuka`) untuk mengamati kekekalan massa saat gas `CO₂` terbentuk.

![Tab 2 Stoikiometri — Hukum Lavoisier](images/prototype_stoichiometry_stage2.png)

#### Tab 3: Penyetaraan Reaksi
Pengaturan koefisien reaksi `aN₂ + bH₂ ⇌ cNH₃` (`a=1, b=3, c=2`) yang memperbarui jumlah atom Nitrogen (biru) dan Hidrogen (abu-abu) secara langsung.

![Tab 3 Stoikiometri — Penyetaraan Reaksi](images/prototype_stoichiometry_stage3.png)

#### Tab 4: Pereaksi Pembatas
Slider mol `H₂` dan `O₂` beserta perhitungan otomatis **Tabel M-R-S** (Mula-Reaksi-Sisa) dan volume air terbentuk.

![Tab 4 Stoikiometri — Pereaksi Pembatas](images/prototype_stoichiometry_stage4.png)

#### Tab 5: Stoikiometri Larutan
Slider volume `KI 0.1 M` (`10–50 mL`) untuk mengamati pembentukan endapan kuning `PbI₂` pada dasar wadah.

![Tab 5 Stoikiometri — Stoikiometri Larutan](images/prototype_stoichiometry_stage5.png)

---

### 6.2 Halaman Konfigurasi Lab Virtual Guru (`VirtualLabConfigView.vue`)

Digunakan oleh **Guru** pada tab *Titrasi asam-basa* untuk mengikat konfigurasi simulasi pada suatu materi, menghasilkan parameter otomatis via AI (*Prompt-to-JSON*), dan menguji simulasi titrasi secara langsung sebelum dipublikasikan ke siswa. (Tab *Stoikiometri (e-LKPD)* pada halaman guru memuat komponen `StoichiometryLab.vue` seperti pada bagian 6.1).

![Tampilan Konfigurasi Lab Virtual Guru — Tab Titrasi Asam-Basa](images/prototype_teacher_lab_config.png)

---

### 6.3 Halaman Eksekusi Lab Virtual Siswa (`StudentDashboard.vue`)

Tampilan praktikum pada portal **Siswa** ketika membuka materi yang memiliki konfigurasi `virtual_labs` dari guru, terdiri atas dua tab mode praktikum:

#### Tab 1: Lab dari Guru (Titrasi Asam-Basa Kustom)
Simulasi buret dan labu Erlenmeyer dengan perubahan warna indikator pada titik ekuivalen, pembacaan pH *real-time*, serta lembar data pengamatan.

![Tampilan Eksekusi Lab Titrasi Siswa — Tab Lab dari Guru](images/prototype_student_titration_lab.png)

#### Tab 2: Stoikiometri (Terintegrasi di Dashboard Siswa)
Akses langsung ke simulasi 5 tahap `StoichiometryLab.vue` dari dalam tab *Laboratorium* pada materi siswa.

![Tampilan Eksekusi Lab Siswa — Tab Stoikiometri](images/prototype_student_stoichiometry_tab.png)
