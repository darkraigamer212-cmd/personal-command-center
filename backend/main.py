from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import shutil
import subprocess

app = FastAPI(
    title='Personal Command Center API',
    description='Backend API for a tracker app with DeepSeek integration.',
    version='0.1.0'
)

class DeepSeekRequest(BaseModel):
    prompt: str

class DeepSeekResponse(BaseModel):
    answer: str

@app.get('/api/health')
def health():
    return {
        'status': 'ok',
        'deepseek_key': bool(os.environ.get('DEEPSEEK_API_KEY'))
    }

def resolve_deepseek_cli() -> str:
    candidate = shutil.which('deepseek') or shutil.which('deepseek.cmd') or shutil.which('deepseek.ps1')
    if candidate:
        return candidate
    appdata = os.environ.get('APPDATA')
    if appdata:
        fallback = os.path.join(appdata, 'npm', 'deepseek.cmd')
        if os.path.exists(fallback):
            return fallback
    raise FileNotFoundError('DeepSeek CLI executable not found')

@app.post('/api/deepseek', response_model=DeepSeekResponse)
def deepseek(request: DeepSeekRequest):
    api_key = os.environ.get('DEEPSEEK_API_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail='DEEPSEEK_API_KEY is not configured')

    payload = request.prompt.strip() or 'Create a short daily tracker plan for a motivated creator.'
    cli_path = resolve_deepseek_cli()
    command = [
        cli_path,
        '--provider', 'deepseek',
        '--model', 'deepseek-v4-pro',
        '--api-key', api_key,
        '-p', payload
    ]

    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=50,
            check=False
        )
    except FileNotFoundError:
        raise HTTPException(status_code=500, detail='DeepSeek CLI is not installed or not available in PATH')
    except subprocess.TimeoutExpired:
        raise HTTPException(status_code=500, detail='DeepSeek request timed out')

    if result.returncode != 0:
        stderr = result.stderr.strip()
        error_message = stderr or 'DeepSeek returned an unexpected error.'
        raise HTTPException(status_code=500, detail=error_message)

    answer = result.stdout.strip() or 'No response from DeepSeek.'
    return { 'answer': answer }
