import { Component, signal, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TtsService } from './tts.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  @ViewChild('audioPlayer') audioPlayer!: ElementRef<HTMLAudioElement>;

  text = signal('Hello, this is a test of the Kokoro TTS system!');
  model = signal('tts-1');
  voice = signal('af_sky');
  
  loading = signal(false);
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  
  rawBlob: Blob | null = null;
  error = signal<string | null>(null);

  voices = [
    { id: 'af_sky', name: 'Sky (Female)', gender: 'female' },
    { id: 'af_bella', name: 'Bella (Female)', gender: 'female' },
    { id: 'af_nicole', name: 'Nicole (Female)', gender: 'female' },
    { id: 'af_sarah', name: 'Sarah (Female)', gender: 'female' },
    { id: 'am_adam', name: 'Adam (Male)', gender: 'male' },
    { id: 'am_michael', name: 'Michael (Male)', gender: 'male' }
  ];

  models = ['tts-1'];

  constructor(
    private ttsService: TtsService,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {}

  generateSpeech() {
    if (!this.text().trim()) return;

    this.loading.set(true);
    this.error.set(null);
    this.duration.set(0);
    this.currentTime.set(0);
    this.isPlaying.set(false);
    this.cdr.detectChanges();

    console.log('Generating speech for:', this.text());
    this.ttsService.generateSpeech(this.text(), this.model(), this.voice()).subscribe({
      next: (blob: Blob) => {
        console.log('Speech generated successfully, blob size:', blob.size, 'type:', blob.type);
        this.rawBlob = blob;
        
        // Use URL.createObjectURL directly on the element for maximum reliability
        const url = URL.createObjectURL(blob);
        const player = this.audioPlayer.nativeElement;
        player.src = url;
        player.load();
        
        console.log('Audio source set to:', url);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Speech generation failed callback:', err);
        this.error.set('Failed to generate speech. Is the engine running on port 3000?');
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      complete: () => {
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  togglePlay() {
    const player = this.audioPlayer.nativeElement;
    if (player.paused) {
      player.play();
      this.isPlaying.set(true);
    } else {
      player.pause();
      this.isPlaying.set(false);
    }
  }

  onTimeUpdate() {
    const player = this.audioPlayer.nativeElement;
    this.currentTime.set(player.currentTime);
  }

  onLoadedMetadata() {
    const player = this.audioPlayer.nativeElement;
    this.duration.set(player.duration);
    this.cdr.detectChanges();
  }

  onEnded() {
    this.isPlaying.set(false);
  }

  seek(event: any) {
    const player = this.audioPlayer.nativeElement;
    player.currentTime = event.target.value;
  }

  formatTime(time: number): string {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  downloadAudio() {
    if (!this.rawBlob) return;
    const url = URL.createObjectURL(this.rawBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.voice()}-${Date.now()}.mp3`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }
}
