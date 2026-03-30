import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TtsService {
  private apiUrl = 'http://localhost:3000/v1/audio/speech';

  constructor(private http: HttpClient) {}

  generateSpeech(
    input: string, 
    model: string = 'tts-1', 
    voice: string = 'af_sky', 
    response_format: string = 'mp3',
    bitrate: number = 128
  ): Observable<Blob> {
    const body: any = {
      model,
      input,
      voice,
      response_format
    };
    
    // Only include bitrate for MP3 if supported by the engine
    if (response_format === 'mp3') {
      body.bitrate = bitrate;
    }

    return this.http.post(this.apiUrl, body, {
      responseType: 'blob'
    });
  }
}
