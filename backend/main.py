"""RyanYt local video processing service.

This service provides validated, non-destructive FFmpeg normalization only. It does
not publish videos or connect to YouTube. Deploy behind authenticated private
storage and an authorization layer before exposing it to users.
"""
from __future__ import annotations
import os, shutil, subprocess, tempfile
from pathlib import Path
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="RyanYt Video Service", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","), allow_methods=["GET", "POST"], allow_headers=["*"])
MAX_BYTES = int(os.getenv("MAX_UPLOAD_BYTES", str(1024**3)))
ALLOWED = {"video/mp4", "video/quicktime", "video/webm", "video/x-matroska"}

@app.get("/health")
def health():
    return {"status": "ok", "ffmpeg": bool(shutil.which("ffmpeg")), "ffprobe": bool(shutil.which("ffprobe"))}

@app.post("/inspect")
async def inspect_video(file: UploadFile = File(...)):
    """Inspect a clip with ffprobe. Incoming bytes are staged temporarily and removed."""
    if file.content_type not in ALLOWED:
        raise HTTPException(415, "Unsupported video type. Use MP4, MOV, WebM or MKV.")
    if not shutil.which("ffprobe"):
        raise HTTPException(503, "FFprobe is not installed on this service.")
    suffix = Path(file.filename or "clip.mp4").suffix.lower()
    if suffix not in {".mp4", ".mov", ".webm", ".mkv"}:
        raise HTTPException(415, "Unsupported file extension.")
    with tempfile.TemporaryDirectory(prefix="ryanyt-") as tmp:
        source = Path(tmp) / ("source" + suffix)
        size = 0
        try:
            with source.open("wb") as out:
                while chunk := await file.read(1024 * 1024):
                    size += len(chunk)
                    if size > MAX_BYTES:
                        raise HTTPException(413, "Video exceeds the configured upload limit.")
                    out.write(chunk)
            if not size:
                raise HTTPException(400, "The uploaded file is empty.")
            result = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size,format_name:stream=codec_type,codec_name,width,height", "-of", "json", str(source)], capture_output=True, text=True, timeout=40, check=False)
            if result.returncode:
                raise HTTPException(422, "The file could not be read as a valid video.")
            import json
            info = json.loads(result.stdout)
            if not any(stream.get("codec_type") == "video" for stream in info.get("streams", [])):
                raise HTTPException(422, "No video stream was found in the uploaded file.")
            return {"filename": Path(file.filename or "clip").name, "size_bytes": size, "format": info.get("format", {}), "streams": info.get("streams", []), "stored": False}
        except subprocess.TimeoutExpired:
            raise HTTPException(408, "Video inspection timed out.")
        finally:
            await file.close()
