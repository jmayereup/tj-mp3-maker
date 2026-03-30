import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TtsService {
  private apiUrl = 'http://localhost:3000/v1/audio/speech';

  constructor(private http: HttpClient) {}

  generateSpeech(input: string, model: string = 'tts-1', voice: string = 'af_sky'): Observable<Blob> {
    const body = {
      model,
      input,
      voice
    };
    return this.http.post(this.apiUrl, body, {
      responseType: 'blob'
    });
  }
}
