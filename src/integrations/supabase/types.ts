export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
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
          extended_time_minutes: number | null
          id: string
          is_active: boolean
          updated_at: string
          user_id: string
          verification_document_url: string | null
          verification_status: string
          verification_type: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          accommodation_type: string
          created_at?: string
          description?: string | null
          extended_time_minutes?: number | null
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id: string
          verification_document_url?: string | null
          verification_status?: string
          verification_type?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          accommodation_type?: string
          created_at?: string
          description?: string | null
          extended_time_minutes?: number | null
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id?: string
          verification_document_url?: string | null
          verification_status?: string
          verification_type?: string | null
          verified_at?: string | null
          verified_by?: string | null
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
      ai_employer_applications: {
        Row: {
          ai_generated_criteria: string | null
          application_status: string
          created_at: string
          employer_id: string
          id: string
          job_id: string
          role_validation: Json | null
          taxonomy_validation: Json | null
          updated_at: string
        }
        Insert: {
          ai_generated_criteria?: string | null
          application_status?: string
          created_at?: string
          employer_id: string
          id?: string
          job_id: string
          role_validation?: Json | null
          taxonomy_validation?: Json | null
          updated_at?: string
        }
        Update: {
          ai_generated_criteria?: string | null
          application_status?: string
          created_at?: string
          employer_id?: string
          id?: string
          job_id?: string
          role_validation?: Json | null
          taxonomy_validation?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_employer_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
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
      api_access_logs: {
        Row: {
          api_key_id: string | null
          created_at: string
          endpoint: string
          error_message: string | null
          id: string
          ip_address: unknown | null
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
          ip_address?: unknown | null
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
          ip_address?: unknown | null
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
      application_rate_limits: {
        Row: {
          attempts: number
          blocked_until: string | null
          created_at: string
          first_attempt: string
          id: string
          identifier: string
          job_id: string
          last_attempt: string
        }
        Insert: {
          attempts?: number
          blocked_until?: string | null
          created_at?: string
          first_attempt?: string
          id?: string
          identifier: string
          job_id: string
          last_attempt?: string
        }
        Update: {
          attempts?: number
          blocked_until?: string | null
          created_at?: string
          first_attempt?: string
          id?: string
          identifier?: string
          job_id?: string
          last_attempt?: string
        }
        Relationships: []
      }
      application_security_log: {
        Row: {
          application_id: string | null
          created_at: string
          event_details: Json | null
          event_type: string
          id: string
          identifier: string
          ip_address: unknown | null
          job_id: string | null
          user_agent: string | null
        }
        Insert: {
          application_id?: string | null
          created_at?: string
          event_details?: Json | null
          event_type: string
          id?: string
          identifier: string
          ip_address?: unknown | null
          job_id?: string | null
          user_agent?: string | null
        }
        Update: {
          application_id?: string | null
          created_at?: string
          event_details?: Json | null
          event_type?: string
          id?: string
          identifier?: string
          ip_address?: unknown | null
          job_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      application_submission_limits: {
        Row: {
          blocked_until: string | null
          created_at: string | null
          email: string
          id: string
          ip_address: unknown | null
          submission_count: number | null
          updated_at: string | null
          window_start: string | null
        }
        Insert: {
          blocked_until?: string | null
          created_at?: string | null
          email: string
          id?: string
          ip_address?: unknown | null
          submission_count?: number | null
          updated_at?: string | null
          window_start?: string | null
        }
        Update: {
          blocked_until?: string | null
          created_at?: string | null
          email?: string
          id?: string
          ip_address?: unknown | null
          submission_count?: number | null
          updated_at?: string | null
          window_start?: string | null
        }
        Relationships: []
      }
      applications: {
        Row: {
          ai_feedback: string | null
          ai_score: number | null
          created_at: string
          email: string
          id: string
          interview_date: string | null
          job_id: string
          name: string
          phone: string | null
          resume_url: string | null
          status: string
          updated_at: string
        }
        Insert: {
          ai_feedback?: string | null
          ai_score?: number | null
          created_at?: string
          email: string
          id?: string
          interview_date?: string | null
          job_id: string
          name: string
          phone?: string | null
          resume_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          ai_feedback?: string | null
          ai_score?: number | null
          created_at?: string
          email?: string
          id?: string
          interview_date?: string | null
          job_id?: string
          name?: string
          phone?: string | null
          resume_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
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
      company_profile_access_log: {
        Row: {
          access_type: string
          accessed_fields: string[] | null
          accessor_user_id: string | null
          company_profile_id: string
          created_at: string
          id: string
          ip_address: unknown | null
          user_agent: string | null
        }
        Insert: {
          access_type: string
          accessed_fields?: string[] | null
          accessor_user_id?: string | null
          company_profile_id: string
          created_at?: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
        }
        Update: {
          access_type?: string
          accessed_fields?: string[] | null
          accessor_user_id?: string | null
          company_profile_id?: string
          created_at?: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
        }
        Relationships: []
      }
      company_profile_rate_limits: {
        Row: {
          access_count: number
          blocked_until: string | null
          created_at: string
          id: string
          identifier: string
          updated_at: string
          window_start: string
        }
        Insert: {
          access_count?: number
          blocked_until?: string | null
          created_at?: string
          id?: string
          identifier: string
          updated_at?: string
          window_start?: string
        }
        Update: {
          access_count?: number
          blocked_until?: string | null
          created_at?: string
          id?: string
          identifier?: string
          updated_at?: string
          window_start?: string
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
      data_normalization_log: {
        Row: {
          ai_model_used: string | null
          application_id: string | null
          created_at: string
          id: string
          normalization_type: string
          normalized_content: string | null
          original_content: string | null
          removed_elements: Json | null
        }
        Insert: {
          ai_model_used?: string | null
          application_id?: string | null
          created_at?: string
          id?: string
          normalization_type: string
          normalized_content?: string | null
          original_content?: string | null
          removed_elements?: Json | null
        }
        Update: {
          ai_model_used?: string | null
          application_id?: string | null
          created_at?: string
          id?: string
          normalization_type?: string
          normalized_content?: string | null
          original_content?: string | null
          removed_elements?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "data_normalization_log_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      data_protection_audit: {
        Row: {
          blocked: boolean | null
          created_at: string | null
          data_hash: string | null
          id: string
          ip_address: unknown | null
          operation: string
          reason: string | null
          table_name: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          blocked?: boolean | null
          created_at?: string | null
          data_hash?: string | null
          id?: string
          ip_address?: unknown | null
          operation: string
          reason?: string | null
          table_name: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          blocked?: boolean | null
          created_at?: string | null
          data_hash?: string | null
          id?: string
          ip_address?: unknown | null
          operation?: string
          reason?: string | null
          table_name?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      embed_rate_limits: {
        Row: {
          blocked_until: string | null
          created_at: string
          id: string
          ip_address: unknown | null
          origin: string
          request_count: number
          updated_at: string
          window_start: string
        }
        Insert: {
          blocked_until?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown | null
          origin: string
          request_count?: number
          updated_at?: string
          window_start?: string
        }
        Update: {
          blocked_until?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown | null
          origin?: string
          request_count?: number
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      employer_leads: {
        Row: {
          company: string
          consent: boolean
          created_at: string
          email: string
          id: string
          ip_address: unknown | null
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
          ip_address?: unknown | null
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
          ip_address?: unknown | null
          name?: string
          needs?: string
          submitted_at?: string
          updated_at?: string
          user_agent?: string | null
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
      interview_audit_log: {
        Row: {
          application_id: string | null
          created_at: string
          details: Json | null
          event_type: string
          id: string
          interview_session_id: string | null
          ip_address: unknown | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          application_id?: string | null
          created_at?: string
          details?: Json | null
          event_type: string
          id?: string
          interview_session_id?: string | null
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          application_id?: string | null
          created_at?: string
          details?: Json | null
          event_type?: string
          id?: string
          interview_session_id?: string | null
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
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
        ]
      }
      interviews: {
        Row: {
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
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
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
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          benefits: string[]
          company: string
          created_at: string
          description: string
          id: string
          job_type: string
          location: string
          requirements: string[]
          salary_range: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          benefits?: string[]
          company: string
          created_at?: string
          description: string
          id?: string
          job_type?: string
          location: string
          requirements?: string[]
          salary_range?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          benefits?: string[]
          company?: string
          created_at?: string
          description?: string
          id?: string
          job_type?: string
          location?: string
          requirements?: string[]
          salary_range?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      matching_analysis: {
        Row: {
          application_id: string
          auc_score: number | null
          created_at: string
          feature_importance: Json | null
          id: string
          job_id: string
          match_score: number
          model_type: string
          model_version: string | null
          prediction_confidence: number | null
        }
        Insert: {
          application_id: string
          auc_score?: number | null
          created_at?: string
          feature_importance?: Json | null
          id?: string
          job_id: string
          match_score: number
          model_type: string
          model_version?: string | null
          prediction_confidence?: number | null
        }
        Update: {
          application_id?: string
          auc_score?: number | null
          created_at?: string
          feature_importance?: Json | null
          id?: string
          job_id?: string
          match_score?: number
          model_type?: string
          model_version?: string | null
          prediction_confidence?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "matching_analysis_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matching_analysis_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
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
          role: string | null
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
          role?: string | null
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
          role?: string | null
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
      role_change_audit: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          ip_address: unknown | null
          new_role: string | null
          old_role: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          ip_address?: unknown | null
          new_role?: string | null
          old_role?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          ip_address?: unknown | null
          new_role?: string | null
          old_role?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          event_details: Json | null
          event_type: string
          id: string
          ip_address: unknown | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_details?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_details?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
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
      voice_agent_interactions: {
        Row: {
          agent_id: string | null
          content: string | null
          conversation_id: string | null
          created_at: string
          id: string
          interaction_type: string
          interview_session_id: string
          metadata: Json | null
          speaker: string
          timestamp: string
          updated_at: string
        }
        Insert: {
          agent_id?: string | null
          content?: string | null
          conversation_id?: string | null
          created_at?: string
          id?: string
          interaction_type?: string
          interview_session_id: string
          metadata?: Json | null
          speaker: string
          timestamp?: string
          updated_at?: string
        }
        Update: {
          agent_id?: string | null
          content?: string | null
          conversation_id?: string | null
          created_at?: string
          id?: string
          interaction_type?: string
          interview_session_id?: string
          metadata?: Json | null
          speaker?: string
          timestamp?: string
          updated_at?: string
        }
        Relationships: []
      }
      webhook_analytics: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string
          id: string
          payload_size: number | null
          response_time_ms: number | null
          status_code: number | null
          success: boolean
          webhook_id: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type: string
          id?: string
          payload_size?: number | null
          response_time_ms?: number | null
          status_code?: number | null
          success?: boolean
          webhook_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string
          id?: string
          payload_size?: number | null
          response_time_ms?: number | null
          status_code?: number | null
          success?: boolean
          webhook_id?: string
        }
        Relationships: []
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
      company_profiles_public: {
        Row: {
          benefits: string[] | null
          company_name: string | null
          company_size: string | null
          created_at: string | null
          culture_description: string | null
          description: string | null
          founded_year: number | null
          id: string | null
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
          id?: string | null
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
          id?: string | null
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      assign_user_role: {
        Args: {
          target_user_id: string
          new_role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
      check_application_rate_limit: {
        Args: {
          p_identifier: string
          p_job_id: string
          p_max_attempts?: number
          p_window_minutes?: number
          p_block_minutes?: number
        }
        Returns: boolean
      }
      check_application_submission_rate_limit: {
        Args: {
          p_email: string
          p_ip_address?: unknown
          p_max_submissions?: number
          p_window_hours?: number
          p_block_hours?: number
        }
        Returns: boolean
      }
      check_company_profile_api_rate_limit: {
        Args: {
          p_identifier: string
          p_max_requests?: number
          p_window_minutes?: number
          p_block_minutes?: number
        }
        Returns: boolean
      }
      check_company_profile_rate_limit: {
        Args: {
          p_identifier: string
          p_max_requests?: number
          p_window_minutes?: number
          p_block_minutes?: number
        }
        Returns: boolean
      }
      check_embed_rate_limit: {
        Args: {
          p_origin: string
          p_ip_address?: unknown
          p_max_requests?: number
          p_window_minutes?: number
          p_block_minutes?: number
        }
        Returns: boolean
      }
      check_enhanced_application_rate_limit: {
        Args: {
          p_email: string
          p_ip_address?: unknown
          p_max_submissions?: number
          p_window_hours?: number
          p_block_hours?: number
        }
        Returns: boolean
      }
      check_rate_limit: {
        Args: {
          p_identifier: string
          p_attempt_type: string
          p_max_attempts?: number
          p_window_minutes?: number
          p_block_minutes?: number
        }
        Returns: boolean
      }
      current_user_has_admin_role: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      generate_api_key: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_company_profiles_public_safe: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          id: string
          company_name: string
          description: string
          industry: string
          location: string
          website: string
          logo_url: string
          company_size: string
          founded_year: number
          culture_description: string
          benefits: string[]
          created_at: string
          updated_at: string
        }[]
      }
      get_current_user_role_secure: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_public_company_profiles_safe: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          id: string
          company_name: string
          description: string
          industry: string
          location: string
          website: string
          logo_url: string
          company_size: string
          founded_year: number
          culture_description: string
          benefits: string[]
          created_at: string
          updated_at: string
        }[]
      }
      get_public_company_profiles_secure: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          id: string
          company_name: string
          description: string
          industry: string
          location: string
          website: string
          logo_url: string
          company_size: string
          founded_year: number
          culture_description: string
          benefits: string[]
          created_at: string
          updated_at: string
        }[]
      }
      get_user_role: {
        Args: { user_id: string }
        Returns: string
      }
      has_role: {
        Args: { required_role: string }
        Returns: boolean
      }
      has_role_new: {
        Args: {
          _user_id: string
          _role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
      remove_user_role: {
        Args: {
          target_user_id: string
          role_to_remove: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
      user_has_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      validate_api_key: {
        Args: { p_api_key: string }
        Returns: {
          key_id: string
          user_id: string
          permissions: Json
          is_valid: boolean
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "hr" | "candidate" | "employer"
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
      app_role: ["admin", "hr", "candidate", "employer"],
    },
  },
} as const
