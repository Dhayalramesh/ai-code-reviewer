from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import json

Base = declarative_base()

class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(Text, nullable=False)
    language = Column(String(50), nullable=False)
    summary = Column(Text)
    suggestions = Column(Text)  # JSON string
    bugs = Column(Text)         # JSON string
    security_issues = Column(Text)  # JSON string
    improvements = Column(Text)     # JSON string
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "code": self.code,
            "language": self.language,
            "summary": self.summary,
            "suggestions": json.loads(self.suggestions) if self.suggestions else [],
            "bugs": json.loads(self.bugs) if self.bugs else [],
            "security_issues": json.loads(self.security_issues) if self.security_issues else [],
            "improvements": json.loads(self.improvements) if self.improvements else [],
            "created_at": self.created_at.isoformat()
        }