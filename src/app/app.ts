import { Component, signal, ChangeDetectorRef, ViewChild, ElementRef, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TtsService } from './tts.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

interface VoiceGroup {
  name: string;
  voices: { id: string, name: string }[];
}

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
  selectedLanguage = signal('American Female');
  format = signal('mp3');
  bitrate = signal<any>(128);
  speed = signal(0.7);
  
  loading = signal(false);
  uploading = signal(false);
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  
  rawBlob: Blob | null = null;
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  bitrates = [
    { id: 64, name: '64 kbps' },
    { id: 96, name: '96 kbps' },
    { id: 128, name: '128 kbps' },
    { id: 192, name: '192 kbps' },
    { id: 256, name: '256 kbps' },
    { id: 320, name: '320 kbps' },
    { id: 'vbr-low', name: '45-85 kbps (VBR)' }
  ];

  formats = [
    { id: 'mp3', name: 'MP3 (Standard)' },
    { id: 'opus', name: 'Opus (VOIP)' },
    { id: 'aac', name: 'AAC (Apple)' },
    { id: 'flac', name: 'FLAC (Lossless)' },
    { id: 'wav', name: 'WAV (Uncompressed)' },
    { id: 'pcm', name: 'PCM (Raw)' }
  ];

  voiceGroups: VoiceGroup[] = [
    { 
      name: 'American Female', 
      voices: [
        { id: 'af_sky', name: 'Sky' },
        { id: 'af_bella', name: 'Bella' },
        { id: 'af_sarah', name: 'Sarah' },
        { id: 'af_nicole', name: 'Nicole' },
        { id: 'af_alloy', name: 'Alloy' },
        { id: 'af_aoede', name: 'Aoede' },
        { id: 'af_heart', name: 'Heart' },
        { id: 'af_jessica', name: 'Jessica' },
        { id: 'af_kore', name: 'Kore' },
        { id: 'af_nova', name: 'Nova' },
        { id: 'af_river', name: 'River' }
      ] 
    },
    { 
      name: 'American Male', 
      voices: [
        { id: 'am_adam', name: 'Adam' },
        { id: 'am_michael', name: 'Michael' },
        { id: 'am_echo', name: 'Echo' },
        { id: 'am_eric', name: 'Eric' },
        { id: 'am_fenrir', name: 'Fenrir' },
        { id: 'am_liam', name: 'Liam' },
        { id: 'am_onyx', name: 'Onyx' },
        { id: 'am_puck', name: 'Puck' },
        { id: 'am_santa', name: 'Santa' }
      ] 
    },
    {
      name: 'British Female',
      voices: [
        { id: 'bf_alice', name: 'Alice' },
        { id: 'bf_emma', name: 'Emma' },
        { id: 'bf_isabella', name: 'Isabella' },
        { id: 'bf_lily', name: 'Lily' }
      ]
    },
    {
      name: 'British Male',
      voices: [
        { id: 'bm_daniel', name: 'Daniel' },
        { id: 'bm_fable', name: 'Fable' },
        { id: 'bm_george', name: 'George' },
        { id: 'bm_lewis', name: 'Lewis' }
      ]
    },
    {
      name: 'European Female',
      voices: [{ id: 'ef_dora', name: 'Dora' }]
    },
    {
      name: 'European Male',
      voices: [
        { id: 'em_alex', name: 'Alex' },
        { id: 'em_santa', name: 'Santa' }
      ]
    },
    {
      name: 'French Female',
      voices: [{ id: 'ff_siwis', name: 'Siwis' }]
    },
    {
      name: 'Hindi Female',
      voices: [
        { id: 'hf_alpha', name: 'Alpha' },
        { id: 'hf_beta', name: 'Beta' }
      ]
    },
    {
      name: 'Hindi Male',
      voices: [
        { id: 'hm_omega', name: 'Omega' },
        { id: 'hm_psi', name: 'Psi' }
      ]
    },
    {
      name: 'Italian Female',
      voices: [{ id: 'if_sara', name: 'Sara' }]
    },
    {
      name: 'Italian Male',
      voices: [{ id: 'im_nicola', name: 'Nicola' }]
    },
    {
      name: 'Japanese Female',
      voices: [
        { id: 'jf_alpha', name: 'Alpha' },
        { id: 'jf_gongitsune', name: 'Gongitsune' },
        { id: 'jf_nezumi', name: 'Nezumi' },
        { id: 'jf_tebukuro', name: 'Tebukuro' }
      ]
    },
    {
      name: 'Japanese Male',
      voices: [{ id: 'jm_kumo', name: 'Kumo' }]
    },
    {
      name: 'Portuguese Female',
      voices: [{ id: 'pf_dora', name: 'Dora' }]
    },
    {
      name: 'Portuguese Male',
      voices: [
        { id: 'pm_alex', name: 'Alex' },
        { id: 'pm_santa', name: 'Santa' }
      ]
    },
    {
      name: 'Chinese Female',
      voices: [
        { id: 'zf_xiaobei', name: 'Xiaobei' },
        { id: 'zf_xiaoni', name: 'Xiaoni' },
        { id: 'zf_xiaoxiao', name: 'Xiaoxiao' },
        { id: 'zf_xiaoyi', name: 'Xiaoyi' }
      ]
    },
    {
      name: 'Chinese Male',
      voices: [
        { id: 'zm_yunjian', name: 'Yunjian' },
        { id: 'zm_yunxi', name: 'Yunxi' },
        { id: 'zm_yunxia', name: 'Yunxia' },
        { id: 'zm_yunyang', name: 'Yunyang' }
      ]
    }
  ];

  filteredVoices = computed(() => {
    const group = this.voiceGroups.find(g => g.name === this.selectedLanguage());
    return group ? group.voices : [];
  });

  models = ['tts-1'];

  constructor(
    private ttsService: TtsService,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {}

  onLanguageChange(newLang: string) {
    this.selectedLanguage.set(newLang);
    const voices = this.filteredVoices();
    if (voices.length > 0) {
      this.voice.set(voices[0].id);
    }
  }

  generateSpeech() {
    if (!this.text().trim()) return;

    this.loading.set(true);
    this.error.set(null);
    this.successMessage.set(null);
    this.duration.set(0);
    this.currentTime.set(0);
    this.isPlaying.set(false);
    this.cdr.detectChanges();

    this.ttsService.generateSpeech(
      this.text(), 
      this.model(), 
      this.voice(), 
      this.format(),
      this.bitrate(),
      this.speed()
    ).subscribe({
      next: (blob: Blob) => {
        this.rawBlob = blob;
        const url = URL.createObjectURL(blob);
        const player = this.audioPlayer.nativeElement;
        player.src = url;
        player.load();
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('TTS error', err);
        this.error.set('Failed to generate speech. Check backend on port 3001.');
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
    a.download = `${this.voice()}-${Date.now()}.${this.format()}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }

  async uploadToR2() {
    if (!this.rawBlob) return;
    this.uploading.set(true);
    this.error.set(null);
    this.successMessage.set(null);
    this.cdr.detectChanges();

    this.ttsService.uploadToR2(this.rawBlob, this.voice(), this.format()).subscribe({
      next: async (res) => {
        await navigator.clipboard.writeText(res.url);
        this.successMessage.set('Uploaded to R2 and link copied!');
        this.uploading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('R2 upload failed', err);
        this.error.set('Cloud upload failed. Check backend logs.');
        this.uploading.set(false);
        this.cdr.detectChanges();
      }
    });
  }
}
