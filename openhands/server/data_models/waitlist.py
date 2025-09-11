from typing import Optional, Dict, Any
from pydantic import BaseModel, EmailStr, Field

class WaitlistDataModel(BaseModel):
    email: EmailStr = Field(..., description="Valid email address to add to waitlist")
    source: Optional[str] = Field(default="website", description="Source of the waitlist signup")
    use_case: Optional[str] = Field(default=None, description="Use case description for waitlist signup")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Additional metadata")

class WaitlistResponse(BaseModel):
    message: str = Field(..., description="Response message")
    already_exists: bool = Field(..., description="Whether email already exists in waitlist")
    data: Optional[Dict[str, Any]] = Field(default=None, description="Waitlist entry data")