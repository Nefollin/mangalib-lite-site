from fastapi import APIRouter, HTTPException, status
from fastapi.responses import FileResponse
import os
from pathlib import Path

router = APIRouter(prefix="/uploads", tags=["File Uploads"])

UPLOAD_DIR = "/app/uploads"

@router.get("/{file_type}/{file_path:path}")
async def get_uploaded_file(file_type: str, file_path: str):
    """Serve uploaded files"""
    
    # Validate file type
    allowed_types = ["covers", "pages"]
    if file_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File type not found"
        )
    
    # Build full file path
    full_path = os.path.join(UPLOAD_DIR, file_type, file_path)
    
    # Check if file exists and is within upload directory (security)
    try:
        full_path = os.path.abspath(full_path)
        upload_dir_abs = os.path.abspath(UPLOAD_DIR)
        
        if not full_path.startswith(upload_dir_abs):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
        
        if not os.path.exists(full_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found"
            )
        
        return FileResponse(full_path)
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )