export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      accessibility_accommodations: {
        Row: {
          accommodation_type: string
          created_at: string
          description: string | null
          extended_time_minutes: number
          id: string
          is_active: boolean
          updated_at: string
          user_id: string
          verification_document_url: string | null
          verification_status: string
          verification_type: string | null
          verified_at: string | null
        }
        Insert: {
          accommodation_type: string
          created_at?: string
          description?: string | null
          extended_time_minutes?: number
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id: string
          verification_document_url?: string | null
          verification_status?: string
          verification_type?: string | null
          verified_at?: string | null
        }
        Update: {
          accommodation_type?: string
          created_at?: string
          description?: string | null
          extended_time_minutes?: number
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id?: string
          verification_document_url?: string | null
          verification_status?: string
          verification_type?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      account_lockouts: {
        Row: {
          id: string
          locked_at: string | null
          locked_until: string
          reason: string
          unlock_token: string | null
          unlocked_at: string | null
          unlocked_by: string | null
          user_id: string
        }
        Insert: {
          id?: string
          locked_at?: string | null
          locked_until: string
          reason: string
          unlock_token?: string | null
          unlocked_at?: string | null
          unlocked_by?: string | null
          user_id: string
        }
        Update: {
          id?: string
          locked_at?: string | null
          locked_until?: string
          reason?: string
          unlock_token?: string | null
          unlocked_at?: string | null
          unlocked_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_analysis_results: {
        Row: {
          ai_provider: string
          analysis_type: string
          application_id: string
          created_at: string
          feedback: string | null
          id: string
          raw_response: Json | null
          score: number | null
        }
        Insert: {
          ai_provider: string
          analysis_type: string
          application_id: string
          created_at?: string
          feedback?: string | null
          id?: string
          raw_response?: Json | null
          score?: number | null
        }
        Update: {
          ai_provider?: string
          analysis_type?: string
          application_id?: string
          created_at?: string
          feedback?: string | null
          id?: string
          raw_response?: Json | null
          score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_analysis_results_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_ai_analysis_results_application"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_analysis_sessions: {
        Row: {
          ai_provider: string
          analysis_results: Json | null
          completed_at: string | null
          confidence_score: number | null
          cost_cents: number | null
          created_at: string | null
          error_message: string | null
          id: string
          input_data: Json
          language_code: string | null
          model_version: string | null
          processing_time_ms: number | null
          session_type: string
          status: string | null
          tokens_used: number | null
          user_id: string | null
        }
        Insert: {
          ai_provider: string
          analysis_results?: Json | null
          completed_at?: string | null
          confidence_score?: number | null
          cost_cents?: number | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          input_data: Json
          language_code?: string | null
          model_version?: string | null
          processing_time_ms?: number | null
          session_type: string
          status?: string | null
          tokens_used?: number | null
          user_id?: string | null
        }
        Update: {
          ai_provider?: string
          analysis_results?: Json | null
          completed_at?: string | null
          confidence_score?: number | null
          cost_cents?: number | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          input_data?: Json
          language_code?: string | null
          model_version?: string | null
          processing_time_ms?: number | null
          session_type?: string
          status?: string | null
          tokens_used?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      ai_assistant_permissions: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          permission_name: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          permission_name: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          permission_name?: string
        }
        Relationships: []
      }
      ai_settings: {
        Row: {
          auto_screening: boolean
          created_at: string
          default_ai_provider: string
          id: string
          interview_duration: number
          updated_at: string
          voice_enabled: boolean
        }
        Insert: {
          auto_screening?: boolean
          created_at?: string
          default_ai_provider?: string
          id?: string
          interview_duration?: number
          updated_at?: string
          voice_enabled?: boolean
        }
        Update: {
          auto_screening?: boolean
          created_at?: string
          default_ai_provider?: string
          id?: string
          interview_duration?: number
          updated_at?: string
          voice_enabled?: boolean
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          anonymous_user_id: string | null
          browser: string | null
          city: string | null
          country_code: string | null
          created_at: string | null
          device_type: string | null
          event_action: string | null
          event_category: string
          event_label: string | null
          event_type: string
          event_value: number | null
          id: string
          ip_address: unknown
          os: string | null
          page_url: string | null
          properties: Json | null
          referrer: string | null
          screen_resolution: string | null
          session_id: string
          timestamp: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          anonymous_user_id?: string | null
          browser?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string | null
          device_type?: string | null
          event_action?: string | null
          event_category: string
          event_label?: string | null
          event_type: string
          event_value?: number | null
          id?: string
          ip_address?: unknown
          os?: string | null
          page_url?: string | null
          properties?: Json | null
          referrer?: string | null
          screen_resolution?: string | null
          session_id: string
          timestamp?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          anonymous_user_id?: string | null
          browser?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string | null
          device_type?: string | null
          event_action?: string | null
          event_category?: string
          event_label?: string | null
          event_type?: string
          event_value?: number | null
          id?: string
          ip_address?: unknown
          os?: string | null
          page_url?: string | null
          properties?: Json | null
          referrer?: string | null
          screen_resolution?: string | null
          session_id?: string
          timestamp?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      anonymous_profiles: {
        Row: {
          anonymous_user_id: string | null
          applied_jobs: string[] | null
          bio: string | null
          created_at: string
          experience_level: string | null
          id: string
          interaction_count: number | null
          job_searches: string[] | null
          preferred_location: string | null
          role_preferences: string[] | null
          skills: string[] | null
          updated_at: string
          viewed_jobs: string[] | null
        }
        Insert: {
          anonymous_user_id?: string | null
          applied_jobs?: string[] | null
          bio?: string | null
          created_at?: string
          experience_level?: string | null
          id?: string
          interaction_count?: number | null
          job_searches?: string[] | null
          preferred_location?: string | null
          role_preferences?: string[] | null
          skills?: string[] | null
          updated_at?: string
          viewed_jobs?: string[] | null
        }
        Update: {
          anonymous_user_id?: string | null
          applied_jobs?: string[] | null
          bio?: string | null
          created_at?: string
          experience_level?: string | null
          id?: string
          interaction_count?: number | null
          job_searches?: string[] | null
          preferred_location?: string | null
          role_preferences?: string[] | null
          skills?: string[] | null
          updated_at?: string
          viewed_jobs?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "anonymous_profiles_anonymous_user_id_fkey"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_anonymous_profiles_user"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
        ]
      }
      anonymous_users: {
        Row: {
          browser_fingerprint: string | null
          created_at: string
          id: string
          ip_address: unknown
          last_activity: string | null
          session_id: string | null
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          browser_fingerprint?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          last_activity?: string | null
          session_id?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          browser_fingerprint?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          last_activity?: string | null
          session_id?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      api_access_logs: {
        Row: {
          api_key_id: string | null
          created_at: string
          endpoint: string
          error_message: string | null
          id: string
          ip_address: unknown
          method: string
          response_time_ms: number | null
          success: boolean
          user_agent: string | null
        }
        Insert: {
          api_key_id?: string | null
          created_at?: string
          endpoint: string
          error_message?: string | null
          id?: string
          ip_address?: unknown
          method: string
          response_time_ms?: number | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          api_key_id?: string | null
          created_at?: string
          endpoint?: string
          error_message?: string | null
          id?: string
          ip_address?: unknown
          method?: string
          response_time_ms?: number | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "api_access_logs_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      api_keys: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          permissions: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          permissions?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          permissions?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      application_fraud_indicators: {
        Row: {
          application_id: string
          auto_flagged: boolean | null
          details: Json | null
          detected_at: string
          id: string
          indicator_type: string
          resolution_status: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string
        }
        Insert: {
          application_id: string
          auto_flagged?: boolean | null
          details?: Json | null
          detected_at?: string
          id?: string
          indicator_type: string
          resolution_status?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity: string
        }
        Update: {
          application_id?: string
          auto_flagged?: boolean | null
          details?: Json | null
          detected_at?: string
          id?: string
          indicator_type?: string
          resolution_status?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_fraud_indicators_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      application_mfa_verifications: {
        Row: {
          application_id: string | null
          attempts: number
          code_sent_at: string
          contact_info: string
          created_at: string
          expires_at: string
          id: string
          updated_at: string
          verification_code_hash: string
          verification_method: string
          verified_at: string | null
        }
        Insert: {
          application_id?: string | null
          attempts?: number
          code_sent_at?: string
          contact_info: string
          created_at?: string
          expires_at: string
          id?: string
          updated_at?: string
          verification_code_hash: string
          verification_method: string
          verified_at?: string | null
        }
        Update: {
          application_id?: string | null
          attempts?: number
          code_sent_at?: string
          contact_info?: string
          created_at?: string
          expires_at?: string
          id?: string
          updated_at?: string
          verification_code_hash?: string
          verification_method?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "application_mfa_verifications_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      application_security_checks: {
        Row: {
          applicant_response: string
          application_id: string
          approved: boolean | null
          approved_at: string | null
          check_type: string
          created_at: string
          id: string
          updated_at: string
        }
        Insert: {
          applicant_response: string
          application_id: string
          approved?: boolean | null
          approved_at?: string | null
          check_type: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          applicant_response?: string
          application_id?: string
          approved?: boolean | null
          approved_at?: string | null
          check_type?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_security_checks_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          ad_source: string | null
          ai_feedback: string | null
          ai_score: number | null
          company_from_applicant: string | null
          compensation_acknowledged: boolean | null
          compensation_acknowledged_at: string | null
          created_at: string
          email: string
          id: string
          interview_date: string | null
          is_anonymous: boolean | null
          job_id: string
          job_title_from_applicant: string | null
          mfa_verified: boolean | null
          mfa_verified_at: string | null
          name: string
          phone: string | null
          reference_number: string | null
          resume_url: string | null
          status: string
          updated_at: string
        }
        Insert: {
          ad_source?: string | null
          ai_feedback?: string | null
          ai_score?: number | null
          company_from_applicant?: string | null
          compensation_acknowledged?: boolean | null
          compensation_acknowledged_at?: string | null
          created_at?: string
          email: string
          id?: string
          interview_date?: string | null
          is_anonymous?: boolean | null
          job_id: string
          job_title_from_applicant?: string | null
          mfa_verified?: boolean | null
          mfa_verified_at?: string | null
          name: string
          phone?: string | null
          reference_number?: string | null
          resume_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          ad_source?: string | null
          ai_feedback?: string | null
          ai_score?: number | null
          company_from_applicant?: string | null
          compensation_acknowledged?: boolean | null
          compensation_acknowledged_at?: string | null
          created_at?: string
          email?: string
          id?: string
          interview_date?: string | null
          is_anonymous?: boolean | null
          job_id?: string
          job_title_from_applicant?: string | null
          mfa_verified?: boolean | null
          mfa_verified_at?: string | null
          name?: string
          phone?: string | null
          reference_number?: string | null
          resume_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_applications_job"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "fk_applications_job"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      ats_integrations: {
        Row: {
          api_endpoint: string | null
          api_key_encrypted: string | null
          ats_provider: string
          company_id: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          last_sync: string | null
          mapping_config: Json | null
          sync_frequency: number | null
          sync_status: string | null
          updated_at: string | null
          webhook_url: string | null
        }
        Insert: {
          api_endpoint?: string | null
          api_key_encrypted?: string | null
          ats_provider: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_sync?: string | null
          mapping_config?: Json | null
          sync_frequency?: number | null
          sync_status?: string | null
          updated_at?: string | null
          webhook_url?: string | null
        }
        Update: {
          api_endpoint?: string | null
          api_key_encrypted?: string | null
          ats_provider?: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_sync?: string | null
          mapping_config?: Json | null
          sync_frequency?: number | null
          sync_status?: string | null
          updated_at?: string | null
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ats_integrations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ats_partner_handoffs: {
        Row: {
          application_id: string
          candidate_data: Json
          completed_at: string | null
          created_at: string
          handoff_status: string
          id: string
          interview_data: Json
          interview_id: string
          job_data: Json
          job_id: string
          partner_response: Json | null
          redirect_url: string | null
          sent_at: string | null
          updated_at: string
        }
        Insert: {
          application_id: string
          candidate_data: Json
          completed_at?: string | null
          created_at?: string
          handoff_status?: string
          id?: string
          interview_data: Json
          interview_id: string
          job_data: Json
          job_id: string
          partner_response?: Json | null
          redirect_url?: string | null
          sent_at?: string | null
          updated_at?: string
        }
        Update: {
          application_id?: string
          candidate_data?: Json
          completed_at?: string | null
          created_at?: string
          handoff_status?: string
          id?: string
          interview_data?: Json
          interview_id?: string
          job_data?: Json
          job_id?: string
          partner_response?: Json | null
          redirect_url?: string | null
          sent_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ats_partner_handoffs_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ats_partner_handoffs_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: false
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ats_partner_handoffs_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: false
            referencedRelation: "job_interviews_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ats_partner_handoffs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "ats_partner_handoffs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      auth_rate_limits: {
        Row: {
          attempt_type: string
          attempts: number
          blocked_until: string | null
          first_attempt: string
          id: string
          identifier: string
          last_attempt: string
        }
        Insert: {
          attempt_type: string
          attempts?: number
          blocked_until?: string | null
          first_attempt?: string
          id?: string
          identifier: string
          last_attempt?: string
        }
        Update: {
          attempt_type?: string
          attempts?: number
          blocked_until?: string | null
          first_attempt?: string
          id?: string
          identifier?: string
          last_attempt?: string
        }
        Relationships: []
      }
      authors: {
        Row: {
          bio: string | null
          created_at: string | null
          credentials: string[] | null
          expertise_areas: string[] | null
          id: string
          image_url: string | null
          is_active: boolean | null
          job_title: string | null
          name: string
          slug: string
          social_profiles: Json | null
          updated_at: string | null
          years_experience: number | null
        }
        Insert: {
          bio?: string | null
          created_at?: string | null
          credentials?: string[] | null
          expertise_areas?: string[] | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          job_title?: string | null
          name: string
          slug: string
          social_profiles?: Json | null
          updated_at?: string | null
          years_experience?: number | null
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          credentials?: string[] | null
          expertise_areas?: string[] | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          job_title?: string | null
          name?: string
          slug?: string
          social_profiles?: Json | null
          updated_at?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      blocked_ips: {
        Row: {
          block_type: string | null
          blocked_at: string | null
          blocked_by: string | null
          blocked_until: string | null
          id: string
          ip_address: unknown
          reason: string
        }
        Insert: {
          block_type?: string | null
          blocked_at?: string | null
          blocked_by?: string | null
          blocked_until?: string | null
          id?: string
          ip_address: unknown
          reason: string
        }
        Update: {
          block_type?: string | null
          blocked_at?: string | null
          blocked_by?: string | null
          blocked_until?: string | null
          id?: string
          ip_address?: unknown
          reason?: string
        }
        Relationships: []
      }
      candidate_interaction_history: {
        Row: {
          ai_response: string | null
          anonymous_user_id: string | null
          created_at: string
          duration_seconds: number | null
          engagement_score: number | null
          extracted_entities: Json | null
          id: string
          interaction_category: string
          interaction_outcome: string | null
          interaction_payload: Json
          interaction_sequence: number
          interaction_subcategory: string | null
          ip_address: unknown
          session_id: string | null
          source_page: string | null
          target_entity_id: string | null
          target_entity_type: string | null
          user_agent: string | null
          user_id: string | null
          user_input: string | null
        }
        Insert: {
          ai_response?: string | null
          anonymous_user_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          engagement_score?: number | null
          extracted_entities?: Json | null
          id?: string
          interaction_category: string
          interaction_outcome?: string | null
          interaction_payload?: Json
          interaction_sequence?: number
          interaction_subcategory?: string | null
          ip_address?: unknown
          session_id?: string | null
          source_page?: string | null
          target_entity_id?: string | null
          target_entity_type?: string | null
          user_agent?: string | null
          user_id?: string | null
          user_input?: string | null
        }
        Update: {
          ai_response?: string | null
          anonymous_user_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          engagement_score?: number | null
          extracted_entities?: Json | null
          id?: string
          interaction_category?: string
          interaction_outcome?: string | null
          interaction_payload?: Json
          interaction_sequence?: number
          interaction_subcategory?: string | null
          ip_address?: unknown
          session_id?: string | null
          source_page?: string | null
          target_entity_id?: string | null
          target_entity_type?: string | null
          user_agent?: string | null
          user_id?: string | null
          user_input?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "candidate_interaction_history_anonymous_user_id_fkey"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_candidate_interaction_anonymous"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_applications: {
        Row: {
          applicant_email: string
          applicant_name: string
          companies_applied: Json
          created_at: string
          id: string
          interviews_completed: number | null
          job_catalog_id: string
          overall_status: string | null
          total_interviews_required: number | null
          updated_at: string
        }
        Insert: {
          applicant_email: string
          applicant_name: string
          companies_applied?: Json
          created_at?: string
          id?: string
          interviews_completed?: number | null
          job_catalog_id: string
          overall_status?: string | null
          total_interviews_required?: number | null
          updated_at?: string
        }
        Update: {
          applicant_email?: string
          applicant_name?: string
          companies_applied?: Json
          created_at?: string
          id?: string
          interviews_completed?: number | null
          job_catalog_id?: string
          overall_status?: string | null
          total_interviews_required?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_applications_job_catalog_id_fkey"
            columns: ["job_catalog_id"]
            isOneToOne: false
            referencedRelation: "job_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      cdn_cache_rules: {
        Row: {
          cache_duration: number
          cache_type: string | null
          compression: boolean | null
          created_at: string | null
          id: string
          is_active: boolean | null
          path_pattern: string
        }
        Insert: {
          cache_duration: number
          cache_type?: string | null
          compression?: boolean | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          path_pattern: string
        }
        Update: {
          cache_duration?: number
          cache_type?: string | null
          compression?: boolean | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          path_pattern?: string
        }
        Relationships: []
      }
      company_profile_access_log: {
        Row: {
          access_type: string
          accessed_fields: string[] | null
          accessor_user_id: string | null
          company_profile_id: string
          created_at: string
          id: string
          ip_address: unknown
          user_agent: string | null
        }
        Insert: {
          access_type: string
          accessed_fields?: string[] | null
          accessor_user_id?: string | null
          company_profile_id: string
          created_at?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
        }
        Update: {
          access_type?: string
          accessed_fields?: string[] | null
          accessor_user_id?: string | null
          company_profile_id?: string
          created_at?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
        }
        Relationships: []
      }
      company_profiles: {
        Row: {
          benefits: string[] | null
          company_name: string
          company_size: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          culture_description: string | null
          description: string | null
          founded_year: number | null
          id: string
          industry: string | null
          location: string | null
          logo_url: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          benefits?: string[] | null
          company_name: string
          company_size?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          culture_description?: string | null
          description?: string | null
          founded_year?: number | null
          id?: string
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          benefits?: string[] | null
          company_name?: string
          company_size?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          culture_description?: string | null
          description?: string | null
          founded_year?: number | null
          id?: string
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      company_profiles_public: {
        Row: {
          benefits: string[] | null
          company_name: string | null
          company_size: string | null
          created_at: string | null
          culture_description: string | null
          description: string | null
          founded_year: number | null
          id: string
          industry: string | null
          location: string | null
          logo_url: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          benefits?: string[] | null
          company_name?: string | null
          company_size?: string | null
          created_at?: string | null
          culture_description?: string | null
          description?: string | null
          founded_year?: number | null
          id: string
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          benefits?: string[] | null
          company_name?: string | null
          company_size?: string | null
          created_at?: string | null
          culture_description?: string | null
          description?: string | null
          founded_year?: number | null
          id?: string
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      company_role_customizations: {
        Row: {
          company_id: string
          created_at: string
          custom_requirements: string[] | null
          duty_weights: Json | null
          id: string
          job_id: string
          primary_duties: string[]
          taxonomy_id: string
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          custom_requirements?: string[] | null
          duty_weights?: Json | null
          id?: string
          job_id: string
          primary_duties?: string[]
          taxonomy_id: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          custom_requirements?: string[] | null
          duty_weights?: Json | null
          id?: string
          job_id?: string
          primary_duties?: string[]
          taxonomy_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_role_customizations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "company_role_customizations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_role_customizations_taxonomy_id_fkey"
            columns: ["taxonomy_id"]
            isOneToOne: false
            referencedRelation: "cybersecurity_taxonomy"
            referencedColumns: ["id"]
          },
        ]
      }
      content_authors: {
        Row: {
          author_id: string | null
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          role: string | null
        }
        Insert: {
          author_id?: string | null
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          role?: string | null
        }
        Update: {
          author_id?: string | null
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_authors_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "authors"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_transcripts: {
        Row: {
          agent_id: string | null
          agent_type: string
          anonymous_user_id: string | null
          conversation_id: string
          created_at: string
          full_transcript: Json
          id: string
          job_interests: string[] | null
          message_count: number | null
          sentiment_analysis: Json | null
          skills_mentioned: string[] | null
          summary: string | null
          topics_discussed: string[] | null
          total_duration_seconds: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          agent_id?: string | null
          agent_type?: string
          anonymous_user_id?: string | null
          conversation_id: string
          created_at?: string
          full_transcript?: Json
          id?: string
          job_interests?: string[] | null
          message_count?: number | null
          sentiment_analysis?: Json | null
          skills_mentioned?: string[] | null
          summary?: string | null
          topics_discussed?: string[] | null
          total_duration_seconds?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agent_id?: string | null
          agent_type?: string
          anonymous_user_id?: string | null
          conversation_id?: string
          created_at?: string
          full_transcript?: Json
          id?: string
          job_interests?: string[] | null
          message_count?: number | null
          sentiment_analysis?: Json | null
          skills_mentioned?: string[] | null
          summary?: string | null
          topics_discussed?: string[] | null
          total_duration_seconds?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversation_transcripts_anonymous_user_id_fkey"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_conversation_transcripts_anonymous"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
        ]
      }
      cybersecurity_taxonomy: {
        Row: {
          category: string
          certifications: string[] | null
          core_duties: string[]
          created_at: string
          experience_level: string
          id: string
          position_title: string
          primary_skills: string[]
          secondary_skills: string[]
          soft_skills: string[]
          tools_technologies: string[] | null
          updated_at: string
        }
        Insert: {
          category: string
          certifications?: string[] | null
          core_duties?: string[]
          created_at?: string
          experience_level?: string
          id?: string
          position_title: string
          primary_skills?: string[]
          secondary_skills?: string[]
          soft_skills?: string[]
          tools_technologies?: string[] | null
          updated_at?: string
        }
        Update: {
          category?: string
          certifications?: string[] | null
          core_duties?: string[]
          created_at?: string
          experience_level?: string
          id?: string
          position_title?: string
          primary_skills?: string[]
          secondary_skills?: string[]
          soft_skills?: string[]
          tools_technologies?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      data_retention_policies: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          last_cleanup: string | null
          retention_days: number
          table_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_cleanup?: string | null
          retention_days: number
          table_name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_cleanup?: string | null
          retention_days?: number
          table_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      device_fingerprints: {
        Row: {
          device_name: string | null
          fingerprint_hash: string
          first_used: string | null
          id: string
          last_used: string | null
          trusted: boolean | null
          user_id: string
        }
        Insert: {
          device_name?: string | null
          fingerprint_hash: string
          first_used?: string | null
          id?: string
          last_used?: string | null
          trusted?: boolean | null
          user_id: string
        }
        Update: {
          device_name?: string | null
          fingerprint_hash?: string
          first_used?: string | null
          id?: string
          last_used?: string | null
          trusted?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      embed_rate_limits: {
        Row: {
          blocked_until: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: unknown
          origin: string
          request_count: number
          updated_at: string
          user_id: string | null
          window_start: string
        }
        Insert: {
          blocked_until?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: unknown
          origin: string
          request_count?: number
          updated_at?: string
          user_id?: string | null
          window_start?: string
        }
        Update: {
          blocked_until?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: unknown
          origin?: string
          request_count?: number
          updated_at?: string
          user_id?: string | null
          window_start?: string
        }
        Relationships: []
      }
      employer_interview_transcripts: {
        Row: {
          audio_url: string | null
          created_at: string
          duration_seconds: number | null
          employer_user_id: string
          id: string
          job_id: string
          question_responses: Json | null
          status: string
          transcript_text: string | null
          updated_at: string
          video_url: string | null
        }
        Insert: {
          audio_url?: string | null
          created_at?: string
          duration_seconds?: number | null
          employer_user_id: string
          id?: string
          job_id: string
          question_responses?: Json | null
          status?: string
          transcript_text?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          audio_url?: string | null
          created_at?: string
          duration_seconds?: number | null
          employer_user_id?: string
          id?: string
          job_id?: string
          question_responses?: Json | null
          status?: string
          transcript_text?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employer_interview_transcripts_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "employer_interview_transcripts_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      employer_job_customizations: {
        Row: {
          company_id: string
          created_at: string
          custom_compensation_range: string | null
          custom_questions: Json
          custom_requirements: Json | null
          id: string
          is_active: boolean
          job_catalog_id: string
          question_weights: Json | null
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          custom_compensation_range?: string | null
          custom_questions?: Json
          custom_requirements?: Json | null
          id?: string
          is_active?: boolean
          job_catalog_id: string
          question_weights?: Json | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          custom_compensation_range?: string | null
          custom_questions?: Json
          custom_requirements?: Json | null
          id?: string
          is_active?: boolean
          job_catalog_id?: string
          question_weights?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employer_job_customizations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employer_job_customizations_job_catalog_id_fkey"
            columns: ["job_catalog_id"]
            isOneToOne: false
            referencedRelation: "job_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      employer_leads: {
        Row: {
          company: string
          consent: boolean
          created_at: string
          email: string
          id: string
          ip_address: unknown
          name: string
          needs: string
          submitted_at: string
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          company: string
          consent?: boolean
          created_at?: string
          email: string
          id?: string
          ip_address?: unknown
          name: string
          needs: string
          submitted_at?: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          company?: string
          consent?: boolean
          created_at?: string
          email?: string
          id?: string
          ip_address?: unknown
          name?: string
          needs?: string
          submitted_at?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      employer_position_contracts: {
        Row: {
          annual_fee: number | null
          company_id: string
          contract_end: string
          contract_start: string
          created_at: string
          discount_percentage: number | null
          id: string
          position_annual_salary: number
          positions_count: number
          status: string | null
          updated_at: string
        }
        Insert: {
          annual_fee?: number | null
          company_id: string
          contract_end: string
          contract_start: string
          created_at?: string
          discount_percentage?: number | null
          id?: string
          position_annual_salary: number
          positions_count: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          annual_fee?: number | null
          company_id?: string
          contract_end?: string
          contract_start?: string
          created_at?: string
          discount_percentage?: number | null
          id?: string
          position_annual_salary?: number
          positions_count?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employer_position_contracts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      encryption_audit_log: {
        Row: {
          column_name: string | null
          created_at: string | null
          error_message: string | null
          id: string
          ip_address: unknown
          operation: string
          success: boolean | null
          table_name: string | null
          user_id: string | null
        }
        Insert: {
          column_name?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          ip_address?: unknown
          operation: string
          success?: boolean | null
          table_name?: string | null
          user_id?: string | null
        }
        Update: {
          column_name?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          ip_address?: unknown
          operation?: string
          success?: boolean | null
          table_name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      error_logs: {
        Row: {
          context: Json | null
          created_at: string | null
          error_message: string
          error_stack: string | null
          error_type: string
          id: string
          ip_address: unknown
          page_url: string | null
          resolved: boolean | null
          session_id: string | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          context?: Json | null
          created_at?: string | null
          error_message: string
          error_stack?: string | null
          error_type: string
          id?: string
          ip_address?: unknown
          page_url?: string | null
          resolved?: boolean | null
          session_id?: string | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          context?: Json | null
          created_at?: string | null
          error_message?: string
          error_stack?: string | null
          error_type?: string
          id?: string
          ip_address?: unknown
          page_url?: string | null
          resolved?: boolean | null
          session_id?: string | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      integrations: {
        Row: {
          category: string
          config_schema: Json | null
          created_at: string
          description: string | null
          icon_url: string | null
          id: string
          install_count: number | null
          is_featured: boolean | null
          name: string
          pricing_model: string | null
          provider_name: string
          rating: number | null
          updated_at: string
        }
        Insert: {
          category: string
          config_schema?: Json | null
          created_at?: string
          description?: string | null
          icon_url?: string | null
          id?: string
          install_count?: number | null
          is_featured?: boolean | null
          name: string
          pricing_model?: string | null
          provider_name: string
          rating?: number | null
          updated_at?: string
        }
        Update: {
          category?: string
          config_schema?: Json | null
          created_at?: string
          description?: string | null
          icon_url?: string | null
          id?: string
          install_count?: number | null
          is_featured?: boolean | null
          name?: string
          pricing_model?: string | null
          provider_name?: string
          rating?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      interview_preparation: {
        Row: {
          completed_at: string | null
          content: Json
          created_at: string
          id: string
          job_id: string | null
          preparation_type: string
          progress: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          content: Json
          created_at?: string
          id?: string
          job_id?: string | null
          preparation_type: string
          progress?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          content?: Json
          created_at?: string
          id?: string
          job_id?: string | null
          preparation_type?: string
          progress?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      interview_questions: {
        Row: {
          created_at: string
          difficulty_level: string
          id: string
          is_active: boolean
          job_category: string | null
          question_text: string
          question_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          difficulty_level?: string
          id?: string
          is_active?: boolean
          job_category?: string | null
          question_text: string
          question_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          difficulty_level?: string
          id?: string
          is_active?: boolean
          job_category?: string | null
          question_text?: string
          question_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      interview_responses: {
        Row: {
          created_at: string
          id: string
          interview_session_id: string
          question_id: string
          question_text: string
          response_duration_seconds: number | null
          response_text: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          interview_session_id: string
          question_id: string
          question_text: string
          response_duration_seconds?: number | null
          response_text?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          interview_session_id?: string
          question_id?: string
          question_text?: string
          response_duration_seconds?: number | null
          response_text?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_interview_responses_question"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "interview_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_interview_responses_session"
            columns: ["interview_session_id"]
            isOneToOne: false
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_interview_responses_session"
            columns: ["interview_session_id"]
            isOneToOne: false
            referencedRelation: "job_interviews_view"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_sessions: {
        Row: {
          application_id: string
          completed_at: string | null
          created_at: string
          duration_minutes: number | null
          feedback: string | null
          id: string
          job_id: string | null
          score: number | null
          started_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          application_id: string
          completed_at?: string | null
          created_at?: string
          duration_minutes?: number | null
          feedback?: string | null
          id?: string
          job_id?: string | null
          score?: number | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          application_id?: string
          completed_at?: string | null
          created_at?: string
          duration_minutes?: number | null
          feedback?: string | null
          id?: string
          job_id?: string | null
          score?: number | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_interview_sessions_application"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interview_sessions_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interview_sessions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "interview_sessions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      interviews: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          interview_type: string
          job_id: string
          notes: string | null
          scheduled_at: string
          score: number | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          interview_type?: string
          job_id: string
          notes?: string | null
          scheduled_at: string
          score?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          interview_type?: string
          job_id?: string
          notes?: string | null
          scheduled_at?: string
          score?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interviews_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "interviews_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      job_bookmarks: {
        Row: {
          created_at: string
          id: string
          job_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_bookmarks_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "job_bookmarks_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      job_catalog: {
        Row: {
          base_annual_salary: number | null
          created_at: string
          id: string
          is_active: boolean
          position_category: string
          position_title: string
          standard_description: string | null
          standard_interview_questions: Json
          standard_requirements: Json
          updated_at: string
        }
        Insert: {
          base_annual_salary?: number | null
          created_at?: string
          id?: string
          is_active?: boolean
          position_category: string
          position_title: string
          standard_description?: string | null
          standard_interview_questions?: Json
          standard_requirements?: Json
          updated_at?: string
        }
        Update: {
          base_annual_salary?: number | null
          created_at?: string
          id?: string
          is_active?: boolean
          position_category?: string
          position_title?: string
          standard_description?: string | null
          standard_interview_questions?: Json
          standard_requirements?: Json
          updated_at?: string
        }
        Relationships: []
      }
      job_recommendations: {
        Row: {
          created_at: string
          id: string
          job_id: string
          match_score: number
          reasons: string[] | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          match_score: number
          reasons?: string[] | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          match_score?: number
          reasons?: string[] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_recommendations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "job_recommendations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          benefits: string[]
          company: string
          company_id: string | null
          created_at: string
          created_by_user_id: string | null
          description: string
          employer_contact: string | null
          external_job_url: string | null
          general_statement: string | null
          id: string
          interview_count: number | null
          job_type: string
          location: string
          market_insights: Json | null
          requirements: string[]
          salary_range: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          benefits?: string[]
          company: string
          company_id?: string | null
          created_at?: string
          created_by_user_id?: string | null
          description: string
          employer_contact?: string | null
          external_job_url?: string | null
          general_statement?: string | null
          id?: string
          interview_count?: number | null
          job_type?: string
          location: string
          market_insights?: Json | null
          requirements?: string[]
          salary_range?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          benefits?: string[]
          company?: string
          company_id?: string | null
          created_at?: string
          created_by_user_id?: string | null
          description?: string
          employer_contact?: string | null
          external_job_url?: string | null
          general_statement?: string | null
          id?: string
          interview_count?: number | null
          job_type?: string
          location?: string
          market_insights?: Json | null
          requirements?: string[]
          salary_range?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          application_updates: boolean | null
          created_at: string
          id: string
          interview_reminders: boolean | null
          job_matches: boolean | null
          marketing: boolean | null
          system_updates: boolean | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          application_updates?: boolean | null
          created_at?: string
          id?: string
          interview_reminders?: boolean | null
          job_matches?: boolean | null
          marketing?: boolean | null
          system_updates?: boolean | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          application_updates?: boolean | null
          created_at?: string
          id?: string
          interview_reminders?: boolean | null
          job_matches?: boolean | null
          marketing?: boolean | null
          system_updates?: boolean | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      page_access_logs: {
        Row: {
          access_granted: boolean
          admin_section_id: string | null
          created_at: string
          id: string
          ip_address: unknown
          page_path: string
          user_agent: string | null
          user_id: string | null
          user_roles: string[]
        }
        Insert: {
          access_granted: boolean
          admin_section_id?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          page_path: string
          user_agent?: string | null
          user_id?: string | null
          user_roles?: string[]
        }
        Update: {
          access_granted?: boolean
          admin_section_id?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          page_path?: string
          user_agent?: string | null
          user_id?: string | null
          user_roles?: string[]
        }
        Relationships: []
      }
      page_access_rules: {
        Row: {
          admin_section_id: string | null
          created_at: string
          id: string
          is_active: boolean
          is_public: boolean
          page_path: string
          priority: number
          required_roles: Database["public"]["Enums"]["app_role"][]
          updated_at: string
        }
        Insert: {
          admin_section_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          is_public?: boolean
          page_path: string
          priority?: number
          required_roles?: Database["public"]["Enums"]["app_role"][]
          updated_at?: string
        }
        Update: {
          admin_section_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          is_public?: boolean
          page_path?: string
          priority?: number
          required_roles?: Database["public"]["Enums"]["app_role"][]
          updated_at?: string
        }
        Relationships: []
      }
      partnership_chat_responses: {
        Row: {
          ai_response: string | null
          anonymous_user_id: string | null
          created_at: string
          id: string
          ip_address: unknown
          message_type: string
          session_id: string
          timestamp: string
          updated_at: string
          user_agent: string | null
          user_context: Json | null
          user_id: string | null
          user_message: string
        }
        Insert: {
          ai_response?: string | null
          anonymous_user_id?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          message_type?: string
          session_id: string
          timestamp?: string
          updated_at?: string
          user_agent?: string | null
          user_context?: Json | null
          user_id?: string | null
          user_message: string
        }
        Update: {
          ai_response?: string | null
          anonymous_user_id?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          message_type?: string
          session_id?: string
          timestamp?: string
          updated_at?: string
          user_agent?: string | null
          user_context?: Json | null
          user_id?: string | null
          user_message?: string
        }
        Relationships: [
          {
            foreignKeyName: "partnership_chat_responses_anonymous_user_id_fkey"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_metrics: {
        Row: {
          connection_type: string | null
          created_at: string | null
          device_type: string | null
          id: string
          metadata: Json | null
          metric_name: string
          metric_unit: string | null
          metric_value: number
          page_url: string | null
          session_id: string
          timestamp: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          connection_type?: string | null
          created_at?: string | null
          device_type?: string | null
          id?: string
          metadata?: Json | null
          metric_name: string
          metric_unit?: string | null
          metric_value: number
          page_url?: string | null
          session_id: string
          timestamp?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          connection_type?: string | null
          created_at?: string | null
          device_type?: string | null
          id?: string
          metadata?: Json | null
          metric_name?: string
          metric_unit?: string | null
          metric_value?: number
          page_url?: string | null
          session_id?: string
          timestamp?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      platform_analytics: {
        Row: {
          created_at: string | null
          dimensions: Json | null
          id: string
          metric_name: string
          metric_type: string
          metric_value: number
          timestamp: string | null
        }
        Insert: {
          created_at?: string | null
          dimensions?: Json | null
          id?: string
          metric_name: string
          metric_type?: string
          metric_value: number
          timestamp?: string | null
        }
        Update: {
          created_at?: string | null
          dimensions?: Json | null
          id?: string
          metric_name?: string
          metric_type?: string
          metric_value?: number
          timestamp?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          availability_date: string | null
          avatar_url: string | null
          bio: string | null
          certifications: string[] | null
          created_at: string
          desired_salary_range: string | null
          education_level: string | null
          email: string | null
          experience_level: string | null
          full_name: string | null
          github_url: string | null
          id: string
          industries: string[] | null
          job_types: string[] | null
          languages: string[] | null
          linkedin_url: string | null
          open_to_sponsorship: boolean | null
          portfolio_url: string | null
          preferred_company_size: string | null
          preferred_location: string | null
          preferred_locations: string[] | null
          role_preferences: string[] | null
          salary_max: number | null
          salary_min: number | null
          skills: string[] | null
          timezone: string | null
          travel_willingness_percent: number | null
          updated_at: string
          user_id: string
          visa_status: string | null
          willing_to_relocate: boolean | null
          work_authorization: string | null
          work_preference: string | null
          years_experience: number | null
        }
        Insert: {
          availability_date?: string | null
          avatar_url?: string | null
          bio?: string | null
          certifications?: string[] | null
          created_at?: string
          desired_salary_range?: string | null
          education_level?: string | null
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          github_url?: string | null
          id?: string
          industries?: string[] | null
          job_types?: string[] | null
          languages?: string[] | null
          linkedin_url?: string | null
          open_to_sponsorship?: boolean | null
          portfolio_url?: string | null
          preferred_company_size?: string | null
          preferred_location?: string | null
          preferred_locations?: string[] | null
          role_preferences?: string[] | null
          salary_max?: number | null
          salary_min?: number | null
          skills?: string[] | null
          timezone?: string | null
          travel_willingness_percent?: number | null
          updated_at?: string
          user_id: string
          visa_status?: string | null
          willing_to_relocate?: boolean | null
          work_authorization?: string | null
          work_preference?: string | null
          years_experience?: number | null
        }
        Update: {
          availability_date?: string | null
          avatar_url?: string | null
          bio?: string | null
          certifications?: string[] | null
          created_at?: string
          desired_salary_range?: string | null
          education_level?: string | null
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          github_url?: string | null
          id?: string
          industries?: string[] | null
          job_types?: string[] | null
          languages?: string[] | null
          linkedin_url?: string | null
          open_to_sponsorship?: boolean | null
          portfolio_url?: string | null
          preferred_company_size?: string | null
          preferred_location?: string | null
          preferred_locations?: string[] | null
          role_preferences?: string[] | null
          salary_max?: number | null
          salary_min?: number | null
          skills?: string[] | null
          timezone?: string | null
          travel_willingness_percent?: number | null
          updated_at?: string
          user_id?: string
          visa_status?: string | null
          willing_to_relocate?: boolean | null
          work_authorization?: string | null
          work_preference?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      prompt_templates: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          template: string
          updated_at: string
          variables: Json | null
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          template: string
          updated_at?: string
          variables?: Json | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          template?: string
          updated_at?: string
          variables?: Json | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_used_at: string | null
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_used_at?: string | null
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_used_at?: string | null
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      request_fingerprints: {
        Row: {
          block_reason: string | null
          blocked: boolean | null
          blocked_until: string | null
          fingerprint_hash: string
          first_seen: string | null
          id: string
          ip_address: unknown
          last_seen: string | null
          request_count: number | null
          user_agent: string | null
        }
        Insert: {
          block_reason?: string | null
          blocked?: boolean | null
          blocked_until?: string | null
          fingerprint_hash: string
          first_seen?: string | null
          id?: string
          ip_address: unknown
          last_seen?: string | null
          request_count?: number | null
          user_agent?: string | null
        }
        Update: {
          block_reason?: string | null
          blocked?: boolean | null
          blocked_until?: string | null
          fingerprint_hash?: string
          first_seen?: string | null
          id?: string
          ip_address?: unknown
          last_seen?: string | null
          request_count?: number | null
          user_agent?: string | null
        }
        Relationships: []
      }
      secure_interview_audit_log: {
        Row: {
          created_at: string
          event_details: Json | null
          event_type: string
          id: string
          ip_address: unknown
          session_id: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          event_details?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_details?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "secure_interview_audit_log_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "secure_interview_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      secure_interview_sessions: {
        Row: {
          application_id: string | null
          candidate_email: string
          candidate_name: string
          candidate_phone: string | null
          conversation_id: string | null
          created_at: string
          device_fingerprint: string | null
          expires_at: string
          id: string
          identity_verification_method: string | null
          identity_verified: boolean
          identity_verified_at: string | null
          interview_completed_at: string | null
          interview_duration_seconds: number | null
          interview_started_at: string | null
          ip_address: unknown
          job_id: string
          mfa_method: string | null
          mfa_verified: boolean
          mfa_verified_at: string | null
          session_token: string
          status: string
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          application_id?: string | null
          candidate_email: string
          candidate_name: string
          candidate_phone?: string | null
          conversation_id?: string | null
          created_at?: string
          device_fingerprint?: string | null
          expires_at?: string
          id?: string
          identity_verification_method?: string | null
          identity_verified?: boolean
          identity_verified_at?: string | null
          interview_completed_at?: string | null
          interview_duration_seconds?: number | null
          interview_started_at?: string | null
          ip_address?: unknown
          job_id: string
          mfa_method?: string | null
          mfa_verified?: boolean
          mfa_verified_at?: string | null
          session_token: string
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          application_id?: string | null
          candidate_email?: string
          candidate_name?: string
          candidate_phone?: string | null
          conversation_id?: string | null
          created_at?: string
          device_fingerprint?: string | null
          expires_at?: string
          id?: string
          identity_verification_method?: string | null
          identity_verified?: boolean
          identity_verified_at?: string | null
          interview_completed_at?: string | null
          interview_duration_seconds?: number | null
          interview_started_at?: string | null
          ip_address?: unknown
          job_id?: string
          mfa_method?: string | null
          mfa_verified?: boolean
          mfa_verified_at?: string | null
          session_token?: string
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "secure_interview_sessions_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      security_alerts: {
        Row: {
          alert_type: string
          created_at: string | null
          description: string
          details: Json | null
          id: string
          ip_address: unknown
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          user_id: string | null
        }
        Insert: {
          alert_type: string
          created_at?: string | null
          description: string
          details?: Json | null
          id?: string
          ip_address?: unknown
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity: string
          user_id?: string | null
        }
        Update: {
          alert_type?: string
          created_at?: string | null
          description?: string
          details?: Json | null
          id?: string
          ip_address?: unknown
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          user_id?: string | null
        }
        Relationships: []
      }
      security_audit_log: {
        Row: {
          affected_table: string | null
          after_state: Json | null
          audit_type: string
          before_state: Json | null
          description: string
          id: string
          performed_at: string
          performed_by: string | null
          remediation_status: string | null
          severity: string
        }
        Insert: {
          affected_table?: string | null
          after_state?: Json | null
          audit_type: string
          before_state?: Json | null
          description: string
          id?: string
          performed_at?: string
          performed_by?: string | null
          remediation_status?: string | null
          severity?: string
        }
        Update: {
          affected_table?: string | null
          after_state?: Json | null
          audit_type?: string
          before_state?: Json | null
          description?: string
          id?: string
          performed_at?: string
          performed_by?: string | null
          remediation_status?: string | null
          severity?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          event_details: Json | null
          event_type: string
          id: string
          ip_address: unknown
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_details?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_details?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      seo_metadata: {
        Row: {
          canonical_url: string | null
          change_frequency: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          keywords: string[] | null
          meta_robots: string | null
          og_description: string | null
          og_image: string | null
          og_title: string | null
          og_type: string | null
          page_path: string
          priority: number | null
          structured_data: Json | null
          title: string | null
          twitter_card: string | null
          twitter_description: string | null
          twitter_image: string | null
          twitter_title: string | null
          updated_at: string | null
        }
        Insert: {
          canonical_url?: string | null
          change_frequency?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          meta_robots?: string | null
          og_description?: string | null
          og_image?: string | null
          og_title?: string | null
          og_type?: string | null
          page_path: string
          priority?: number | null
          structured_data?: Json | null
          title?: string | null
          twitter_card?: string | null
          twitter_description?: string | null
          twitter_image?: string | null
          twitter_title?: string | null
          updated_at?: string | null
        }
        Update: {
          canonical_url?: string | null
          change_frequency?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          meta_robots?: string | null
          og_description?: string | null
          og_image?: string | null
          og_title?: string | null
          og_type?: string | null
          page_path?: string
          priority?: number | null
          structured_data?: Json | null
          title?: string | null
          twitter_card?: string | null
          twitter_description?: string | null
          twitter_image?: string | null
          twitter_title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sitemap_entries: {
        Row: {
          change_frequency: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          last_modified: string | null
          priority: number | null
          url: string
        }
        Insert: {
          change_frequency?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_modified?: string | null
          priority?: number | null
          url: string
        }
        Update: {
          change_frequency?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_modified?: string | null
          priority?: number | null
          url?: string
        }
        Relationships: []
      }
      soc2_access_reviews: {
        Row: {
          actions_taken: string[] | null
          anomalies_found: number | null
          completed_at: string | null
          created_at: string | null
          id: string
          review_data: Json | null
          review_period_end: string
          review_period_start: string
          reviewed_by: string | null
          roles_reviewed: number | null
          status: string
          users_reviewed: number | null
        }
        Insert: {
          actions_taken?: string[] | null
          anomalies_found?: number | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          review_data?: Json | null
          review_period_end: string
          review_period_start: string
          reviewed_by?: string | null
          roles_reviewed?: number | null
          status?: string
          users_reviewed?: number | null
        }
        Update: {
          actions_taken?: string[] | null
          anomalies_found?: number | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          review_data?: Json | null
          review_period_end?: string
          review_period_start?: string
          reviewed_by?: string | null
          roles_reviewed?: number | null
          status?: string
          users_reviewed?: number | null
        }
        Relationships: []
      }
      soc2_audit_events: {
        Row: {
          action: string
          control_id: string | null
          created_at: string | null
          details: Json | null
          event_type: string
          id: string
          ip_address: unknown
          resource_id: string | null
          resource_type: string | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          control_id?: string | null
          created_at?: string | null
          details?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown
          resource_id?: string | null
          resource_type?: string | null
          status: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          control_id?: string | null
          created_at?: string | null
          details?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown
          resource_id?: string | null
          resource_type?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "soc2_audit_events_control_id_fkey"
            columns: ["control_id"]
            isOneToOne: false
            referencedRelation: "soc2_controls"
            referencedColumns: ["control_id"]
          },
        ]
      }
      soc2_controls: {
        Row: {
          automated_check: boolean | null
          category: string
          control_id: string
          control_name: string
          created_at: string | null
          description: string
          evidence_required: string[] | null
          id: string
          implementation_status: string
          last_verified_at: string | null
          last_verified_by: string | null
          updated_at: string | null
        }
        Insert: {
          automated_check?: boolean | null
          category: string
          control_id: string
          control_name: string
          created_at?: string | null
          description: string
          evidence_required?: string[] | null
          id?: string
          implementation_status?: string
          last_verified_at?: string | null
          last_verified_by?: string | null
          updated_at?: string | null
        }
        Update: {
          automated_check?: boolean | null
          category?: string
          control_id?: string
          control_name?: string
          created_at?: string | null
          description?: string
          evidence_required?: string[] | null
          id?: string
          implementation_status?: string
          last_verified_at?: string | null
          last_verified_by?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      soc2_reports: {
        Row: {
          compliance_score: number | null
          created_at: string | null
          findings: string[] | null
          generated_by: string | null
          id: string
          recommendations: string[] | null
          report_data: Json
          report_period_end: string
          report_period_start: string
          report_type: string
        }
        Insert: {
          compliance_score?: number | null
          created_at?: string | null
          findings?: string[] | null
          generated_by?: string | null
          id?: string
          recommendations?: string[] | null
          report_data: Json
          report_period_end: string
          report_period_start: string
          report_type: string
        }
        Update: {
          compliance_score?: number | null
          created_at?: string | null
          findings?: string[] | null
          generated_by?: string | null
          id?: string
          recommendations?: string[] | null
          report_data?: Json
          report_period_end?: string
          report_period_start?: string
          report_type?: string
        }
        Relationships: []
      }
      user_integrations: {
        Row: {
          config: Json | null
          id: string
          installed_at: string
          integration_id: string
          is_active: boolean | null
          user_id: string
        }
        Insert: {
          config?: Json | null
          id?: string
          installed_at?: string
          integration_id: string
          is_active?: boolean | null
          user_id: string
        }
        Update: {
          config?: Json | null
          id?: string
          installed_at?: string
          integration_id?: string
          is_active?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      user_interactions: {
        Row: {
          anonymous_user_id: string | null
          created_at: string
          id: string
          interaction_data: Json | null
          interaction_type: string
          ip_address: unknown
          page_url: string | null
          session_duration: number | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          anonymous_user_id?: string | null
          created_at?: string
          id?: string
          interaction_data?: Json | null
          interaction_type: string
          ip_address?: unknown
          page_url?: string | null
          session_duration?: number | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          anonymous_user_id?: string | null
          created_at?: string
          id?: string
          interaction_data?: Json | null
          interaction_type?: string
          ip_address?: unknown
          page_url?: string | null
          session_duration?: number | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_user_interactions_anonymous"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_interactions_anonymous_user_id_fkey"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_knowledge_base_items: {
        Row: {
          content: string
          created_at: string
          id: string
          item_type: string
          source_data: Json | null
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          item_type?: string
          source_data?: Json | null
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          item_type?: string
          source_data?: Json | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      voice_conversations: {
        Row: {
          agent_id: string
          anonymous_user_id: string | null
          conversation_id: string
          created_at: string | null
          ended_at: string | null
          id: string
          metadata: Json | null
          started_at: string | null
          user_id: string | null
        }
        Insert: {
          agent_id: string
          anonymous_user_id?: string | null
          conversation_id: string
          created_at?: string | null
          ended_at?: string | null
          id?: string
          metadata?: Json | null
          started_at?: string | null
          user_id?: string | null
        }
        Update: {
          agent_id?: string
          anonymous_user_id?: string | null
          conversation_id?: string
          created_at?: string | null
          ended_at?: string | null
          id?: string
          metadata?: Json | null
          started_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      xml_job_feeds: {
        Row: {
          company_id: string | null
          created_at: string
          feed_name: string
          feed_url: string
          field_mappings: Json
          id: string
          is_active: boolean
          jobs_imported: number | null
          last_sync_at: string | null
          last_sync_error: string | null
          last_sync_status: string | null
          sync_frequency_hours: number
          updated_at: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          feed_name: string
          feed_url: string
          field_mappings?: Json
          id?: string
          is_active?: boolean
          jobs_imported?: number | null
          last_sync_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          sync_frequency_hours?: number
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          feed_name?: string
          feed_url?: string
          field_mappings?: Json
          id?: string
          is_active?: boolean
          jobs_imported?: number | null
          last_sync_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          sync_frequency_hours?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "xml_job_feeds_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      zapier_webhooks: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          trigger_event: string
          updated_at: string
          webhook_url: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          trigger_event: string
          updated_at?: string
          webhook_url: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          trigger_event?: string
          updated_at?: string
          webhook_url?: string
        }
        Relationships: []
      }
    }
    Views: {
      employer_application_metrics: {
        Row: {
          accepted_count: number | null
          company_id: string | null
          interview_scheduled_count: number | null
          job_id: string | null
          job_title: string | null
          latest_application_date: string | null
          pending_count: number | null
          rejected_count: number | null
          total_applications: number | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      job_interviews_view: {
        Row: {
          application_id: string | null
          completed_at: string | null
          conversation_id: string | null
          created_at: string | null
          duration_minutes: number | null
          feedback: string | null
          id: string | null
          interview_summary: string | null
          interview_transcript: Json | null
          job_id: string | null
          job_interests: string[] | null
          score: number | null
          skills_mentioned: string[] | null
          started_at: string | null
          status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_interview_sessions_application"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interview_sessions_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interview_sessions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "employer_application_metrics"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "interview_sessions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      anonymize_pii_for_analytics: { Args: { p_text: string }; Returns: string }
      auto_block_suspicious_ips: { Args: never; Returns: undefined }
      check_auth_rate_limit_progressive: {
        Args: { p_identifier: string }
        Returns: {
          allowed: boolean
          attempts: number
          delay_seconds: number
        }[]
      }
      check_embed_rate_limit: {
        Args: {
          p_block_minutes?: number
          p_ip_address?: unknown
          p_max_requests?: number
          p_origin: string
          p_window_minutes?: number
        }
        Returns: boolean
      }
      check_enhanced_rate_limit: {
        Args: {
          p_burst_limit?: number
          p_endpoint: string
          p_identifier: string
          p_max_requests?: number
          p_window_minutes?: number
        }
        Returns: boolean
      }
      check_page_access: {
        Args: { p_page_path: string; p_user_id: string }
        Returns: boolean
      }
      check_public_api_rate_limit: {
        Args: {
          p_endpoint: string
          p_ip_address: unknown
          p_max_requests?: number
          p_window_minutes?: number
        }
        Returns: boolean
      }
      check_rate_limit: {
        Args: {
          p_attempt_type: string
          p_block_minutes?: number
          p_identifier: string
          p_max_attempts?: number
          p_window_minutes?: number
        }
        Returns: boolean
      }
      cleanup_old_sensitive_data: { Args: never; Returns: undefined }
      current_user_has_admin_role: { Args: never; Returns: boolean }
      decrypt_profile_data: {
        Args: { p_encrypted_data: string; p_user_id: string }
        Returns: string
      }
      encrypt_profile_data: {
        Args: { p_data: string; p_user_id: string }
        Returns: string
      }
      generate_api_key: { Args: never; Returns: string }
      get_company_profiles_authenticated: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          benefits: string[]
          company_name: string
          company_size: string
          created_at: string
          culture_description: string
          description: string
          founded_year: number
          id: string
          industry: string
          location: string
          logo_url: string
          updated_at: string
          website: string
        }[]
      }
      get_company_profiles_public_safe: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          benefits: string[]
          company_name: string
          company_size: string
          created_at: string
          culture_description: string
          description: string
          founded_year: number
          id: string
          industry: string
          location: string
          logo_url: string
          updated_at: string
          website: string
        }[]
      }
      get_current_user_role_secure: { Args: never; Returns: string }
      get_public_company_profiles_safe: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          benefits: string[]
          company_name: string
          company_size: string
          created_at: string
          culture_description: string
          description: string
          founded_year: number
          id: string
          industry: string
          location: string
          logo_url: string
          updated_at: string
          website: string
        }[]
      }
      get_public_company_profiles_secure: {
        Args: { p_ip_address?: unknown; p_limit?: number; p_offset?: number }
        Returns: {
          benefits: string[]
          company_name: string
          company_size: string
          created_at: string
          culture_description: string
          description: string
          founded_year: number
          id: string
          industry: string
          location: string
          logo_url: string
          updated_at: string
          website: string
        }[]
      }
      get_public_integration_showcase: {
        Args: { p_limit?: number }
        Returns: {
          category: string
          id: string
          is_featured: boolean
          name: string
          provider_name: string
        }[]
      }
      get_public_job_previews: {
        Args: { p_limit?: number }
        Returns: {
          company: string
          created_at: string
          id: string
          job_type: string
          location: string
          title: string
        }[]
      }
      get_public_taxonomy_previews: {
        Args: { p_limit?: number }
        Returns: {
          category: string
          experience_level: string
          id: string
          position_title: string
        }[]
      }
      get_secure_interview_statistics: { Args: never; Returns: Json }
      get_soc2_compliance_status: {
        Args: never
        Returns: {
          compliance_percentage: number
          critical_findings: number
          implemented_controls: number
          in_progress_controls: number
          last_audit_date: string
          not_implemented_controls: number
          total_controls: number
        }[]
      }
      get_user_role: { Args: { user_id: string }; Returns: string }
      has_role:
        | { Args: { required_role: string }; Returns: boolean }
        | {
            Args: {
              required_role: Database["public"]["Enums"]["app_role"]
              user_id: string
            }
            Returns: boolean
          }
      hash_mfa_code: { Args: { p_code: string }; Returns: string }
      hash_pii: { Args: { p_text: string }; Returns: string }
      insert_soc2_audit_event: {
        Args: {
          p_action?: string
          p_control_id?: string
          p_details?: Json
          p_event_type: string
          p_resource_id?: string
          p_resource_type?: string
          p_status?: string
        }
        Returns: string
      }
      is_job_owner: {
        Args: { p_job_id: string; p_user_id: string }
        Returns: boolean
      }
      log_admin_action: {
        Args: {
          action_type: string
          details?: Json
          target_id?: string
          target_table?: string
        }
        Returns: undefined
      }
      log_soc2_audit_event: {
        Args: {
          p_action?: string
          p_control_id?: string
          p_details?: Json
          p_event_type: string
          p_resource_id?: string
          p_resource_type?: string
          p_status?: string
        }
        Returns: string
      }
      log_suspicious_activity: {
        Args: { p_details?: Json; p_event_type: string; p_identifier: string }
        Returns: undefined
      }
      monitor_public_data_access: { Args: never; Returns: undefined }
      validate_admin_access: { Args: never; Returns: boolean }
      validate_api_key: {
        Args: { p_api_key: string }
        Returns: {
          is_valid: boolean
          key_id: string
          permissions: Json
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "hr" | "employer" | "jobseeker" | "unauthorized"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "hr", "employer", "jobseeker", "unauthorized"],
    },
  },
} as const
