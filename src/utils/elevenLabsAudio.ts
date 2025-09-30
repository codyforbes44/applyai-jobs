/**
 * Enhanced ElevenLabs audio utilities with proper audio queue management
 * and improved error handling for real-time voice interviews
 */

export interface AudioChunk {
  id: string;
  data: Uint8Array;
  timestamp: number;
  duration?: number;
}

export class ElevenLabsAudioRecorder {
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private isRecording = false;

  constructor(private onAudioData: (audioData: string) => void) {}

  async start(): Promise<void> {
    if (this.isRecording) {
      console.log('Audio recording already active');
      return;
    }

    try {
      console.log('Starting ElevenLabs audio recording...');
      
      // Request microphone with optimal settings for ElevenLabs
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000, // ElevenLabs prefers 16kHz
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Create audio context with matching sample rate
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
        latencyHint: 'interactive'
      });

      // Resume context if suspended (required for mobile)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      this.source = this.audioContext.createMediaStreamSource(this.stream);
      this.processor = this.audioContext.createScriptProcessor(2048, 1, 1); // Smaller buffer for lower latency

      this.processor.onaudioprocess = (event) => {
        if (!this.isRecording) return;

        const inputData = event.inputBuffer.getChannelData(0);
        const base64Audio = this.encodeAudioToBase64(new Float32Array(inputData));
        this.onAudioData(base64Audio);
      };

      this.source.connect(this.processor);
      this.processor.connect(this.audioContext.destination);
      
      this.isRecording = true;
      console.log('✅ ElevenLabs audio recording started successfully');
    } catch (error) {
      console.error('❌ Error starting audio recording:', error);
      this.cleanup();
      throw new Error(`Failed to start audio recording: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  stop(): void {
    console.log('Stopping ElevenLabs audio recording...');
    this.isRecording = false;
    this.cleanup();
  }

  private cleanup(): void {
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
  }

  private encodeAudioToBase64(float32Array: Float32Array): string {
    // Convert Float32 to Int16 for ElevenLabs
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    
    // Convert to base64
    const uint8Array = new Uint8Array(int16Array.buffer);
    let binary = '';
    const chunkSize = 0x8000;
    
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
      binary += String.fromCharCode.apply(null, Array.from(chunk));
    }
    
    return btoa(binary);
  }

  get isActive(): boolean {
    return this.isRecording;
  }
}

export class ElevenLabsAudioPlayer {
  private audioQueue: AudioChunk[] = [];
  private isPlaying = false;
  private audioContext: AudioContext | null = null;
  private currentlyPlaying: HTMLAudioElement | null = null;
  
  constructor() {
    this.initializeAudioContext();
  }

  private async initializeAudioContext(): Promise<void> {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 22050, // ElevenLabs outputs at various rates, let browser handle resampling
        latencyHint: 'interactive'
      });

      // Resume if suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      console.log('✅ ElevenLabs audio context initialized');
    } catch (error) {
      console.error('❌ Failed to initialize audio context:', error);
    }
  }

  async playAudioChunk(base64Audio: string): Promise<void> {
    if (!base64Audio || base64Audio.length === 0) {
      console.warn('Empty audio chunk received');
      return;
    }

    try {
      const audioChunk: AudioChunk = {
        id: `chunk_${Date.now()}_${Math.random()}`,
        data: this.base64ToUint8Array(base64Audio),
        timestamp: Date.now()
      };

      console.log(`🎵 Queuing audio chunk: ${audioChunk.id}, size: ${audioChunk.data.length} bytes`);
      this.audioQueue.push(audioChunk);

      if (!this.isPlaying) {
        await this.processQueue();
      }
    } catch (error) {
      console.error('❌ Error playing audio chunk:', error);
    }
  }

  private async processQueue(): Promise<void> {
    if (this.isPlaying || this.audioQueue.length === 0) {
      return;
    }

    this.isPlaying = true;
    console.log(`🎧 Starting audio playback queue (${this.audioQueue.length} chunks)`);

    while (this.audioQueue.length > 0) {
      const chunk = this.audioQueue.shift()!;
      try {
        await this.playChunk(chunk);
      } catch (error) {
        console.error(`❌ Error playing chunk ${chunk.id}:`, error);
        // Continue with next chunk even if current fails
      }
    }

    this.isPlaying = false;
    console.log('✅ Audio playback queue completed');
  }

  private async playChunk(chunk: AudioChunk): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Create audio element for immediate playback
        const audioBlob = new Blob([chunk.data], { 
          type: 'audio/mp3' // ElevenLabs returns MP3 format
        });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        const audio = new Audio(audioUrl);
        audio.preload = 'auto';
        audio.volume = 1.0;
        
        // Set current playing reference
        this.currentlyPlaying = audio;

        audio.oncanplaythrough = () => {
          console.log(`🎵 Playing chunk ${chunk.id}`);
          audio.play().catch(reject);
        };

        audio.onended = () => {
          console.log(`✅ Finished playing chunk ${chunk.id}`);
          URL.revokeObjectURL(audioUrl);
          this.currentlyPlaying = null;
          resolve();
        };

        audio.onerror = (e) => {
          console.error(`❌ Audio playback error for chunk ${chunk.id}:`, e);
          URL.revokeObjectURL(audioUrl);
          this.currentlyPlaying = null;
          reject(new Error(`Audio playback failed for chunk ${chunk.id}`));
        };

        // Trigger loading
        audio.load();
      } catch (error) {
        reject(error);
      }
    });
  }

  private base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  stop(): void {
    console.log('🛑 Stopping audio playback');
    this.audioQueue = [];
    this.isPlaying = false;
    
    if (this.currentlyPlaying) {
      this.currentlyPlaying.pause();
      this.currentlyPlaying = null;
    }
  }

  get queueLength(): number {
    return this.audioQueue.length;
  }

  get playbackActive(): boolean {
    return this.isPlaying;
  }
}

export class ElevenLabsWebSocketManager {
  private websocket: WebSocket | null = null;
  private recorder: ElevenLabsAudioRecorder | null = null;
  private player: ElevenLabsAudioPlayer | null = null;
  private connectionState: 'disconnected' | 'connecting' | 'connected' = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  
  constructor(
    private onMessage: (message: any) => void,
    private onConnectionChange: (connected: boolean) => void,
    private onError: (error: string) => void
  ) {
    this.player = new ElevenLabsAudioPlayer();
  }

  async connect(jobId: string): Promise<void> {
    if (this.connectionState === 'connected' || this.connectionState === 'connecting') {
      console.log('Already connected or connecting');
      return;
    }

    try {
      this.connectionState = 'connecting';
      this.onConnectionChange(false);

      console.log('🔌 Connecting to ElevenLabs WebSocket for job:', jobId);
      
      // Use the correct edge function for interviews
      const wsUrl = `wss://shfmhmreawwfjbaeiogp.functions.supabase.co/elevenlabs-websocket-relay?jobId=${jobId}`;
      this.websocket = new WebSocket(wsUrl);

      this.websocket.onopen = async () => {
        console.log('✅ ElevenLabs WebSocket connected');
        this.connectionState = 'connected';
        this.reconnectAttempts = 0;
        this.onConnectionChange(true);
        
        // Start audio recording
        await this.startRecording();
      };

      this.websocket.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('📨 ElevenLabs message:', message.type || 'unknown');
          
          // Handle audio playback
          if (this.shouldPlayAudio(message)) {
            const audioData = this.extractAudioData(message);
            if (audioData) {
              await this.player?.playAudioChunk(audioData);
            }
          }
          
          // Forward to message handler
          this.onMessage(message);
        } catch (error) {
          console.error('❌ Error processing WebSocket message:', error);
        }
      };

      this.websocket.onerror = (error) => {
        console.error('❌ ElevenLabs WebSocket error:', error);
        this.onError('WebSocket connection error');
      };

      this.websocket.onclose = (event) => {
        console.log('🔌 ElevenLabs WebSocket closed:', event.code, event.reason);
        this.connectionState = 'disconnected';
        this.onConnectionChange(false);
        this.stopRecording();
        
        // Attempt reconnection if not intentional
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.attemptReconnection(jobId);
        }
      };

    } catch (error) {
      this.connectionState = 'disconnected';
      this.onConnectionChange(false);
      console.error('❌ Failed to connect to ElevenLabs:', error);
      this.onError(`Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async attemptReconnection(jobId: string): Promise<void> {
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
    
    console.log(`🔄 Attempting reconnection ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms`);
    
    setTimeout(() => {
      this.connect(jobId);
    }, delay);
  }

  private async startRecording(): Promise<void> {
    try {
      this.recorder = new ElevenLabsAudioRecorder((audioData) => {
        if (this.websocket?.readyState === WebSocket.OPEN) {
          this.websocket.send(JSON.stringify({
            type: 'user_audio_chunk',
            audio_base_64: audioData
          }));
        }
      });
      
      await this.recorder.start();
      console.log('🎤 Audio recording started');
    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      this.onError(`Microphone access failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private stopRecording(): void {
    if (this.recorder) {
      this.recorder.stop();
      this.recorder = null;
      console.log('🎤 Audio recording stopped');
    }
  }

  private shouldPlayAudio(message: any): boolean {
    return !!(
      message.type === 'audio' ||
      (message.type === 'agent_response' && message.agent_response_audio_delta) ||
      message.audio_base_64 ||
      message.audio
    );
  }

  private extractAudioData(message: any): string | null {
    if (message.type === 'audio' && message.audio_event?.audio_base_64) {
      return message.audio_event.audio_base_64;
    }
    if (message.type === 'agent_response' && message.agent_response_audio_delta?.audio_base_64) {
      return message.agent_response_audio_delta.audio_base_64;
    }
    if (message.audio_base_64) {
      return message.audio_base_64;
    }
    if (message.audio) {
      return message.audio;
    }
    return null;
  }

  sendMessage(message: any): void {
    if (this.websocket?.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify(message));
      console.log('📤 Sent message:', message.type || 'unknown');
    } else {
      console.warn('⚠️ Cannot send message: WebSocket not connected');
    }
  }

  disconnect(): void {
    console.log('🔌 Disconnecting ElevenLabs WebSocket');
    
    this.stopRecording();
    this.player?.stop();
    
    if (this.websocket) {
      this.websocket.close(1000, 'User disconnected');
      this.websocket = null;
    }
    
    this.connectionState = 'disconnected';
    this.onConnectionChange(false);
  }

  get isConnected(): boolean {
    return this.connectionState === 'connected';
  }

  get isConnecting(): boolean {
    return this.connectionState === 'connecting';
  }

  get isSpeaking(): boolean {
    return this.player?.playbackActive || false;
  }
}