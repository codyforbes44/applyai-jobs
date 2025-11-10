/// <reference types="react" />

export interface ElevenLabsMessageEvent extends CustomEvent {
  detail: {
    text: string;
    role: 'user' | 'agent';
    timestamp?: number;
  };
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'elevenlabs-convai': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          'agent-id'?: string;
          'action-text'?: string;
          'start-call-text'?: string;
          'end-call-text'?: string;
          'expand-text'?: string;
          'listening-text'?: string;
          'speaking-text'?: string;
          'override-language'?: string;
          'override-prompt'?: string;
          'override-first-message'?: string;
          'override-voice-id'?: string;
          'dynamic-variables'?: string;
        },
        HTMLElement
      >;
    }
  }
}
