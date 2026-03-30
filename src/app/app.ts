import { Component, signal, ChangeDetectorRef, ViewChild, ElementRef, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TtsService } from './tts.service';
import { DomSanitizer } from '@angular/platform-browser';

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
  voice = signal('af_heart');
  selectedLanguage = signal('American Female');
  format = signal('mp3');
  bitrate = signal<any>('vbr-low');
  speed = signal(0.7);
  
  loading = signal(false);
  uploading = signal(false);
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  
  languageMenuOpen = signal(false);
  voiceMenuOpen = signal(false);
  formatMenuOpen = signal(false);
  bitrateMenuOpen = signal(false);

  rawBlob: Blob | null = null;
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  bitrates = [
    { id: 'vbr-low', name: '45-85 kbps (VBR)' },
    { id: 64, name: '64 kbps' },
    { id: 96, name: '96 kbps' },
    { id: 128, name: '128 kbps' }
  ];

  formats = [
    { id: 'mp3', name: 'MP3 (Standard)' },
    { id: 'wav', name: 'WAV (Uncompressed)' }
  ];

  voiceGroups: VoiceGroup[] = [
    { 
      name: 'American Female', 
      voices: [
        { id: 'af_heart', name: 'Heart (A) ❤️' },
        { id: 'af_bella', name: 'Bella (A-) 🔥' },
        { id: 'af_nicole', name: 'Nicole (B-) 🎧' },
        { id: 'af_aoede', name: 'Aoede (C+)' },
        { id: 'af_kore', name: 'Kore (C+)' },
        { id: 'af_sarah', name: 'Sarah (C+)' },
        { id: 'af_nova', name: 'Nova (C)' },
        { id: 'af_alloy', name: 'Alloy (C)' },
        { id: 'af_sky', name: 'Sky (C-)' },
        { id: 'af_jessica', name: 'Jessica (D)' },
        { id: 'af_river', name: 'River (D)' }
      ] 
    },
    { 
      name: 'American Male', 
      voices: [
        { id: 'am_fenrir', name: 'Fenrir (C+)' },
        { id: 'am_michael', name: 'Michael (C+)' },
        { id: 'am_puck', name: 'Puck (C+)' },
        { id: 'am_echo', name: 'Echo (D)' },
        { id: 'am_eric', name: 'Eric (D)' },
        { id: 'am_liam', name: 'Liam (D)' },
        { id: 'am_onyx', name: 'Onyx (D)' },
        { id: 'am_adam', name: 'Adam (F+)' },
        { id: 'am_santa', name: 'Santa (D-)' }
      ] 
    },
    {
      name: 'British Female',
      voices: [
        { id: 'bf_emma', name: 'Emma (B-)' },
        { id: 'bf_isabella', name: 'Isabella (C)' },
        { id: 'bf_alice', name: 'Alice (D)' },
        { id: 'bf_lily', name: 'Lily (D)' }
      ]
    },
    {
      name: 'British Male',
      voices: [
        { id: 'bm_fable', name: 'Fable (C)' },
        { id: 'bm_george', name: 'George (C)' },
        { id: 'bm_daniel', name: 'Daniel (D)' },
        { id: 'bm_lewis', name: 'Lewis (D+)' }
      ]
    },
    {
      name: 'French Female',
      voices: [{ id: 'ff_siwis', name: 'Siwis (B-)' }]
    },
    { 
      name: 'Japanese', 
      voices: [
        { id: 'jf_alpha', name: 'Alpha (C+)' },
        { id: 'jf_gongitsune', name: 'Gongitsune (C)' },
        { id: 'jf_tebukuro', name: 'Tebukuro (C)' },
        { id: 'jf_nezumi', name: 'Nezumi (C-)' },
        { id: 'jm_kumo', name: 'Kumo (C-)' }
      ] 
    },
    {
      name: 'Hindi',
      voices: [
        { id: 'hf_alpha', name: 'Alpha (C)' },
        { id: 'hf_beta', name: 'Beta (C)' },
        { id: 'hm_omega', name: 'Omega (C)' },
        { id: 'hm_psi', name: 'Psi (C)' }
      ]
    },
    {
      name: 'Italian',
      voices: [
        { id: 'if_sara', name: 'Sara (C)' },
        { id: 'im_nicola', name: 'Nicola (C)' }
      ]
    },
    {
      name: 'Spanish',
      voices: [
        { id: 'ef_dora', name: 'Dora (Standard)' },
        { id: 'em_alex', name: 'Alex (Male)' },
        { id: 'em_santa', name: 'Santa (Male)' }
      ]
    },
    {
      name: 'Portuguese',
      voices: [
        { id: 'pf_dora', name: 'Dora (Standard)' },
        { id: 'pm_alex', name: 'Alex (Male)' },
        { id: 'pm_santa', name: 'Santa (Male)' }
      ]
    },
    {
      name: 'Chinese',
      voices: [
        { id: 'zf_xiaobei', name: 'Xiaobei (D)' },
        { id: 'zf_xiaoni', name: 'Xiaoni (D)' },
        { id: 'zf_xiaoxiao', name: 'Xiaoxiao (D)' },
        { id: 'zf_xiaoyi', name: 'Xiaoyi (D)' },
        { id: 'zm_yunjian', name: 'Yunjian (D)' },
        { id: 'zm_yunxi', name: 'Yunxi (D)' },
        { id: 'zm_yunxia', name: 'Yunxia (D)' },
        { id: 'zm_yunyang', name: 'Yunyang (D)' }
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

  @HostListener('document:click')
  onDocumentClick() {
    this.closeMenus();
  }

  async pasteFromClipboard() {
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (clipboardText) {
        this.text.set(clipboardText);
      }
    } catch (err) {
      console.error('Failed to read clipboard', err);
      this.error.set('Could not access clipboard. Please paste manually.');
      setTimeout(() => this.error.set(null), 3000);
    }
  }

  closeMenus() {
    this.languageMenuOpen.set(false);
    this.voiceMenuOpen.set(false);
    this.formatMenuOpen.set(false);
    this.bitrateMenuOpen.set(false);
  }

  toggleLanguageMenu(event: Event) {
    event.stopPropagation();
    const currentState = this.languageMenuOpen();
    this.closeMenus();
    this.languageMenuOpen.set(!currentState);
  }

  toggleVoiceMenu(event: Event) {
    event.stopPropagation();
    const currentState = this.voiceMenuOpen();
    this.closeMenus();
    this.voiceMenuOpen.set(!currentState);
  }

  toggleFormatMenu(event: Event) {
    event.stopPropagation();
    const currentState = this.formatMenuOpen();
    this.closeMenus();
    this.formatMenuOpen.set(!currentState);
  }

  toggleBitrateMenu(event: Event) {
    event.stopPropagation();
    const currentState = this.bitrateMenuOpen();
    this.closeMenus();
    this.bitrateMenuOpen.set(!currentState);
  }

  selectLanguage(lang: string) {
    this.onLanguageChange(lang);
    this.closeMenus();
  }

  selectVoice(voiceId: string) {
    this.voice.set(voiceId);
    this.closeMenus();
  }

  selectFormat(id: string) {
    this.format.set(id);
    this.closeMenus();
  }

  selectBitrate(id: any) {
    this.bitrate.set(id);
    this.closeMenus();
  }

  getSelectedVoiceName(): string {
    const voices = this.filteredVoices();
    const v = voices.find(v => v.id === this.voice());
    return v ? v.name : 'Select Voice';
  }

  getFormatName(): string {
    const f = this.formats.find(f => f.id === this.format());
    return f ? f.name : 'Select Format';
  }

  getBitrateName(): string {
    const b = this.bitrates.find(b => b.id === this.bitrate());
    return b ? b.name : 'Select Bitrate';
  }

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
