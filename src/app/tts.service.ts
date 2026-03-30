import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TtsService {
  // Now pointing to our Express proxy instead of directly to Kokoro
  private apiUrl = 'http://localhost:3001/v1/audio/speech';
  private uploadUrl = 'http://localhost:3001/audio/upload';

  constructor(private http: HttpClient) {}

  generateSpeech(
    input: string, 
    model: string = 'tts-1', 
    voice: string = 'af_sky', 
    response_format: string = 'mp3',
    bitrate: number = 128
  ): Observable<Blob> {
    const body = {
      model,
      input,
      voice,
      response_format,
      bitrate
    };
    
    return this.http.post(this.apiUrl, body, {
      responseType: 'blob'
    });
  }

  uploadToR2(blob: Blob, voice: string, format: string): Observable<{ url: string }> {
    return this.http.post<{ url: string }>(
      `${this.uploadUrl}?voice=${voice}&format=${format}`, 
      blob,
      {
        headers: { 'Content-Type': `audio/${format}` }
      }
    );
  }
}
