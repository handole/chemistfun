from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.modules.classes.models import GradeLevel
from app.modules.content.models import VirtualLabStatus


# --- Module Schemas ---

class ModuleBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="Module/Chapter title")
    order_index: int = Field(default=0, ge=0, description="Display order index")


class ModuleCreate(ModuleBase):
    grade_level: GradeLevel = Field(default=GradeLevel.X, description="Grade level: X, XI, or XII")


class ModuleUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    grade_level: Optional[GradeLevel] = None
    order_index: Optional[int] = Field(None, ge=0)


class ModuleResponse(ModuleBase):
    id: int
    uuid: UUID
    grade_level: GradeLevel

    model_config = ConfigDict(from_attributes=True)


# --- Material Schemas ---

class MaterialBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="Material title")
    content_html: Optional[str] = Field(None, description="Rich text / HTML content")
    order_index: int = Field(default=0, ge=0, description="Display order index")
    is_published: bool = Field(default=False, description="Publication status")


class MaterialCreate(MaterialBase):
    module_id: int = Field(..., description="ID of the parent module")


class MaterialUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    content_html: Optional[str] = None
    order_index: Optional[int] = Field(None, ge=0)
    is_published: Optional[bool] = None


class MaterialResponse(MaterialBase):
    id: int
    uuid: UUID
    module_id: int

    model_config = ConfigDict(from_attributes=True)


# --- VirtualLab Schemas ---

class VirtualLabBase(BaseModel):
    ai_prompt_history: Optional[str] = Field(None, description="Teacher prompt history to AI")
    config_data: Dict[str, Any] = Field(default_factory=dict, description="AI/Simulation config parameters for Vue.js")
    html: Optional[str] = Field(None, description="Full HTML page content for the virtual lab")
    status: VirtualLabStatus = Field(default=VirtualLabStatus.DRAFT, description="Status of the virtual lab")


class VirtualLabCreate(VirtualLabBase):
    material_id: int = Field(..., description="1-to-1 material ID")


class VirtualLabUpdate(BaseModel):
    ai_prompt_history: Optional[str] = None
    config_data: Optional[Dict[str, Any]] = None
    html: Optional[str] = None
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


class AIMaterialGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=2, description="Topik sub-materi yang ingin dibuat")
    module_id: Optional[int] = Field(None, description="ID modul terkait")


class AIMaterialGenerateResponse(BaseModel):
    title: str
    content_html: str


class AIChemBotRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=1000, description="Pertanyaan kimia siswa")


class AIChemBotResponse(BaseModel):
    answer: str


# --- Worksheet (LKS Digital) Schemas ---

class WorksheetBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="Judul kegiatan LKS")
    module_number: int = Field(default=1, ge=1, description="Nomor modul terkait (1..4)")
    scenario_refs: List[Dict[str, Any]] = Field(default_factory=list, description="Referensi skenario lab terkait")
    prompt_html: str = Field(..., min_length=1, description="Instruksi/pertanyaan LKS")
    fields_schema: List[Dict[str, Any]] = Field(default_factory=list, description="Skema field input & kunci jawaban")
    order_index: int = Field(default=0, ge=0, description="Urutan tampil LKS")
    is_published: bool = Field(default=True, description="Status publikasi LKS")


class WorksheetCreate(WorksheetBase):
    material_id: Optional[int] = Field(None, description="ID materi terkait")
    virtual_lab_id: Optional[int] = Field(None, description="ID virtual lab terkait")


class WorksheetUpdate(BaseModel):
    material_id: Optional[int] = None
    virtual_lab_id: Optional[int] = None
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    module_number: Optional[int] = Field(None, ge=1)
    scenario_refs: Optional[List[Dict[str, Any]]] = None
    prompt_html: Optional[str] = None
    fields_schema: Optional[List[Dict[str, Any]]] = None
    order_index: Optional[int] = Field(None, ge=0)
    is_published: Optional[bool] = None


class WorksheetResponse(WorksheetBase):
    id: int
    uuid: UUID
    material_id: Optional[int] = None
    virtual_lab_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WorksheetSubmitRequest(BaseModel):
    answers: Dict[str, Any] = Field(default_factory=dict, description="Jawaban siswa per key field")


class WorksheetSubmissionResponse(BaseModel):
    id: int
    uuid: UUID
    worksheet_id: int
    student_id: int
    answers: Dict[str, Any]
    is_correct: bool
    score: float
    feedback: Optional[str] = None
    submitted_at: datetime

    model_config = ConfigDict(from_attributes=True)



__all__ = [
    "ModuleBase",
    "ModuleCreate",
    "ModuleUpdate",
    "ModuleResponse",
    "MaterialBase",
    "MaterialCreate",
    "MaterialUpdate",
    "MaterialResponse",
    "VirtualLabBase",
    "VirtualLabCreate",
    "VirtualLabUpdate",
    "VirtualLabResponse",
    "VerifyInquiryRequest",
    "VerifyInquiryResponse",
    "AILabGenerateRequest",
    "AILabGenerateResponse",
    "AIMaterialGenerateRequest",
    "AIMaterialGenerateResponse",
    "AIChemBotRequest",
    "AIChemBotResponse",
    "WorksheetBase",
    "WorksheetCreate",
    "WorksheetUpdate",
    "WorksheetResponse",
    "WorksheetSubmitRequest",
    "WorksheetSubmissionResponse",
]

