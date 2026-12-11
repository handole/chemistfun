import enum
import uuid as py_uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any, Dict, List, Optional

from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.modules.classes.models import GradeLevel

if TYPE_CHECKING:
    from app.modules.assessment.models import EvaluationMetric, Quiz
    from app.modules.users.models import User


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
    html: Mapped[Optional[str]] = mapped_column(Text,nullable=True)
    status: Mapped[VirtualLabStatus] = mapped_column(Enum(    VirtualLabStatus,    name="virtual_lab_status",    native_enum=True,    values_callable=lambda x: [e.value for e in x],),default=VirtualLabStatus.DRAFT,nullable=False)

    # Relationships
    material: Mapped["Material"] = relationship("Material",back_populates="virtual_lab")
    worksheets: Mapped[List["Worksheet"]] = relationship("Worksheet", back_populates="virtual_lab")


class Worksheet(Base):
    """Lembar Kerja Siswa (LKS Digital) yang terpisah dari tabel virtual_labs."""
    __tablename__ = "worksheets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    uuid: Mapped[py_uuid.UUID] = mapped_column(UUID(as_uuid=True), default=py_uuid.uuid4, unique=True, nullable=False, index=True)
    material_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("materials.id", ondelete="CASCADE"), nullable=True, index=True)
    virtual_lab_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("virtual_labs.id", ondelete="SET NULL"), nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    module_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    scenario_refs: Mapped[List[Dict[str, Any]]] = mapped_column(JSONB, default=list, nullable=False)
    prompt_html: Mapped[str] = mapped_column(Text, nullable=False)
    fields_schema: Mapped[List[Dict[str, Any]]] = mapped_column(JSONB, default=list, nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    material: Mapped[Optional["Material"]] = relationship("Material")
    virtual_lab: Mapped[Optional["VirtualLab"]] = relationship("VirtualLab", back_populates="worksheets")
    submissions: Mapped[List["WorksheetSubmission"]] = relationship("WorksheetSubmission", back_populates="worksheet", cascade="all, delete-orphan")


class WorksheetSubmission(Base):
    """Menyimpan jawaban dan hasil verifikasi LKS Digital per siswa."""
    __tablename__ = "worksheet_submissions"
    __table_args__ = (
        UniqueConstraint("worksheet_id", "student_id", name="uq_worksheet_student_submission"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    uuid: Mapped[py_uuid.UUID] = mapped_column(UUID(as_uuid=True), default=py_uuid.uuid4, unique=True, nullable=False, index=True)
    worksheet_id: Mapped[int] = mapped_column(Integer, ForeignKey("worksheets.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    answers: Mapped[Dict[str, Any]] = mapped_column(JSONB, default=dict, nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    worksheet: Mapped["Worksheet"] = relationship("Worksheet", back_populates="submissions")
    student: Mapped["User"] = relationship("User")


__all__ = ["VirtualLabStatus", "Module", "Material", "VirtualLab", "Worksheet", "WorksheetSubmission"]
