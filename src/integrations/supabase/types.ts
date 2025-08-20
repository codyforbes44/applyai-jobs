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
      accessibility_user_behavior: {
        Row: {
          context: Json | null
          difficulty_indicators: Json | null
          element_type: string | null
          id: string
          interaction_type: string
          timestamp: string
          user_id: string
        }
        Insert: {
          context?: Json | null
          difficulty_indicators?: Json | null
          element_type?: string | null
          id?: string
          interaction_type: string
          timestamp?: string
          user_id: string
        }
        Update: {
          context?: Json | null
          difficulty_indicators?: Json | null
          element_type?: string | null
          id?: string
          interaction_type?: string
          timestamp?: string
          user_id?: string
        }
        Relationships: []
      }
      accommodation_sessions: {
        Row: {
          accommodations_applied: Json
          effectiveness_rating: number | null
          id: string
          notes: string | null
          session_end: string | null
          session_start: string
          session_type: string
          user_id: string
        }
        Insert: {
          accommodations_applied?: Json
          effectiveness_rating?: number | null
          id?: string
          notes?: string | null
          session_end?: string | null
          session_start?: string
          session_type: string
          user_id: string
        }
        Update: {
          accommodations_applied?: Json
          effectiveness_rating?: number | null
          id?: string
          notes?: string | null
          session_end?: string | null
          session_start?: string
          session_type?: string
          user_id?: string
        }
        Relationships: []
      }
      accommodation_templates: {
        Row: {
          accommodation_type: string
          assistive_technologies: Json | null
          compliance_standards: string[] | null
          created_at: string
          description: string | null
          extended_time_minutes: number | null
          id: string
          implementation_notes: string | null
          industry: string | null
          name: string
          role_type: string | null
        }
        Insert: {
          accommodation_type: string
          assistive_technologies?: Json | null
          compliance_standards?: string[] | null
          created_at?: string
          description?: string | null
          extended_time_minutes?: number | null
          id?: string
          implementation_notes?: string | null
          industry?: string | null
          name: string
          role_type?: string | null
        }
        Update: {
          accommodation_type?: string
          assistive_technologies?: Json | null
          compliance_standards?: string[] | null
          created_at?: string
          description?: string | null
          extended_time_minutes?: number | null
          id?: string
          implementation_notes?: string | null
          industry?: string | null
          name?: string
          role_type?: string | null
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
        ]
      }
      anonymous_users: {
        Row: {
          browser_fingerprint: string | null
          created_at: string
          id: string
          ip_address: unknown | null
          last_activity: string | null
          session_id: string | null
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          browser_fingerprint?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown | null
          last_activity?: string | null
          session_id?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          browser_fingerprint?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown | null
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
          ip_address: unknown | null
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
          ip_address?: unknown | null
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
          ip_address?: unknown | null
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
        ]
      }
      career_paths: {
        Row: {
          created_at: string
          description: string | null
          difficulty_level: number
          estimated_duration_months: number | null
          id: string
          name: string
          required_certifications: string[] | null
          skill_progression: Json
          starting_position: string | null
          target_position: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          difficulty_level?: number
          estimated_duration_months?: number | null
          id?: string
          name: string
          required_certifications?: string[] | null
          skill_progression?: Json
          starting_position?: string | null
          target_position?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          difficulty_level?: number
          estimated_duration_months?: number | null
          id?: string
          name?: string
          required_certifications?: string[] | null
          skill_progression?: Json
          starting_position?: string | null
          target_position?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "career_paths_starting_position_fkey"
            columns: ["starting_position"]
            isOneToOne: false
            referencedRelation: "cybersecurity_taxonomy"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_paths_target_position_fkey"
            columns: ["target_position"]
            isOneToOne: false
            referencedRelation: "cybersecurity_taxonomy"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_roadmaps: {
        Row: {
          career_impact_score: number | null
          cost_estimate: number | null
          created_at: string
          description: string | null
          difficulty_level: number
          estimated_study_hours: number | null
          exam_format: string | null
          id: string
          name: string
          prerequisites: string[] | null
          provider: string
          validity_years: number | null
        }
        Insert: {
          career_impact_score?: number | null
          cost_estimate?: number | null
          created_at?: string
          description?: string | null
          difficulty_level?: number
          estimated_study_hours?: number | null
          exam_format?: string | null
          id?: string
          name: string
          prerequisites?: string[] | null
          provider: string
          validity_years?: number | null
        }
        Update: {
          career_impact_score?: number | null
          cost_estimate?: number | null
          created_at?: string
          description?: string | null
          difficulty_level?: number
          estimated_study_hours?: number | null
          exam_format?: string | null
          id?: string
          name?: string
          prerequisites?: string[] | null
          provider?: string
          validity_years?: number | null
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
      compliance_reports: {
        Row: {
          compliance_score: number | null
          generated_at: string
          generated_by: string | null
          id: string
          organization_id: string | null
          recommendations: Json | null
          report_type: string
          violations: Json | null
        }
        Insert: {
          compliance_score?: number | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          organization_id?: string | null
          recommendations?: Json | null
          report_type: string
          violations?: Json | null
        }
        Update: {
          compliance_score?: number | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          organization_id?: string | null
          recommendations?: Json | null
          report_type?: string
          violations?: Json | null
        }
        Relationships: []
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
      learning_paths: {
        Row: {
          created_at: string
          description: string | null
          difficulty_level: number | null
          estimated_duration_weeks: number | null
          id: string
          learning_modules: Json | null
          progress_percentage: number | null
          target_skills: Json | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          difficulty_level?: number | null
          estimated_duration_weeks?: number | null
          id?: string
          learning_modules?: Json | null
          progress_percentage?: number | null
          target_skills?: Json | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          difficulty_level?: number | null
          estimated_duration_weeks?: number | null
          id?: string
          learning_modules?: Json | null
          progress_percentage?: number | null
          target_skills?: Json | null
          title?: string
          updated_at?: string
          user_id?: string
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
      mentorship_matches: {
        Row: {
          completed_at: string | null
          created_at: string
          duration_weeks: number | null
          goals: string | null
          id: string
          matching_score: number | null
          mentee_id: string
          mentor_id: string
          started_at: string | null
          status: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          duration_weeks?: number | null
          goals?: string | null
          id?: string
          matching_score?: number | null
          mentee_id: string
          mentor_id: string
          started_at?: string | null
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          duration_weeks?: number | null
          goals?: string | null
          id?: string
          matching_score?: number | null
          mentee_id?: string
          mentor_id?: string
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
      mentorship_profiles: {
        Row: {
          availability_hours: number | null
          bio: string | null
          created_at: string
          experience_years: number | null
          expertise_areas: string[] | null
          id: string
          is_mentor: boolean
          linkedin_url: string | null
          mentorship_style: string | null
          user_id: string
        }
        Insert: {
          availability_hours?: number | null
          bio?: string | null
          created_at?: string
          experience_years?: number | null
          expertise_areas?: string[] | null
          id?: string
          is_mentor?: boolean
          linkedin_url?: string | null
          mentorship_style?: string | null
          user_id: string
        }
        Update: {
          availability_hours?: number | null
          bio?: string | null
          created_at?: string
          experience_years?: number | null
          expertise_areas?: string[] | null
          id?: string
          is_mentor?: boolean
          linkedin_url?: string | null
          mentorship_style?: string | null
          user_id?: string
        }
        Relationships: []
      }
      nist_framework_mapping: {
        Row: {
          created_at: string
          id: string
          mapping_strength: number
          nist_category: string
          nist_subcategory: string
          taxonomy_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          mapping_strength?: number
          nist_category: string
          nist_subcategory: string
          taxonomy_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mapping_strength?: number
          nist_category?: string
          nist_subcategory?: string
          taxonomy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "nist_framework_mapping_taxonomy_id_fkey"
            columns: ["taxonomy_id"]
            isOneToOne: false
            referencedRelation: "cybersecurity_taxonomy"
            referencedColumns: ["id"]
          },
        ]
      }
      partnership_chat_responses: {
        Row: {
          ai_response: string | null
          anonymous_user_id: string | null
          created_at: string
          id: string
          ip_address: unknown | null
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
          ip_address?: unknown | null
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
          ip_address?: unknown | null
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
      salary_benchmarks: {
        Row: {
          collected_at: string
          company_size: string | null
          data_source: string | null
          experience_level: string
          id: string
          industry: string | null
          location: string
          max_salary: number | null
          median_salary: number | null
          min_salary: number | null
          position_title: string
        }
        Insert: {
          collected_at?: string
          company_size?: string | null
          data_source?: string | null
          experience_level: string
          id?: string
          industry?: string | null
          location: string
          max_salary?: number | null
          median_salary?: number | null
          min_salary?: number | null
          position_title: string
        }
        Update: {
          collected_at?: string
          company_size?: string | null
          data_source?: string | null
          experience_level?: string
          id?: string
          industry?: string | null
          location?: string
          max_salary?: number | null
          median_salary?: number | null
          min_salary?: number | null
          position_title?: string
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
      sigint_alerts: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          created_at: string
          event_id: string | null
          id: string
          level: string
          message: string
          rule_id: string | null
        }
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          level?: string
          message: string
          rule_id?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          level?: string
          message?: string
          rule_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sigint_alerts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "sigint_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sigint_alerts_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "sigint_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      sigint_analysis: {
        Row: {
          created_at: string
          event_id: string | null
          findings: Json
          id: string
          risk_score: number | null
          status: string
          summary: string | null
        }
        Insert: {
          created_at?: string
          event_id?: string | null
          findings?: Json
          id?: string
          risk_score?: number | null
          status?: string
          summary?: string | null
        }
        Update: {
          created_at?: string
          event_id?: string | null
          findings?: Json
          id?: string
          risk_score?: number | null
          status?: string
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sigint_analysis_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "sigint_events"
            referencedColumns: ["id"]
          },
        ]
      }
      sigint_entities: {
        Row: {
          confidence: number | null
          created_at: string
          entity_type: string
          entity_value: string
          event_id: string
          id: string
          metadata: Json
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          entity_type: string
          entity_value: string
          event_id: string
          id?: string
          metadata?: Json
        }
        Update: {
          confidence?: number | null
          created_at?: string
          entity_type?: string
          entity_value?: string
          event_id?: string
          id?: string
          metadata?: Json
        }
        Relationships: [
          {
            foreignKeyName: "sigint_entities_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "sigint_events"
            referencedColumns: ["id"]
          },
        ]
      }
      sigint_events: {
        Row: {
          captured_at: string
          category: string | null
          created_at: string
          created_by: string | null
          entities: Json
          id: string
          normalized: string | null
          raw_payload: Json
          severity: string
          source_id: string | null
          tags: string[] | null
          updated_at: string
        }
        Insert: {
          captured_at?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          entities?: Json
          id?: string
          normalized?: string | null
          raw_payload?: Json
          severity?: string
          source_id?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          captured_at?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          entities?: Json
          id?: string
          normalized?: string | null
          raw_payload?: Json
          severity?: string
          source_id?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sigint_events_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sigint_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      sigint_rules: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          pattern: Json
          severity: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          pattern?: Json
          severity?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          pattern?: Json
          severity?: string
          updated_at?: string
        }
        Relationships: []
      }
      sigint_sources: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          settings: Json
          source_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          settings?: Json
          source_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          settings?: Json
          source_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      skills_market_data: {
        Row: {
          average_salary: number | null
          collected_at: string
          data_source: string | null
          demand_score: number
          growth_rate: number | null
          id: string
          region: string | null
          skill_name: string
        }
        Insert: {
          average_salary?: number | null
          collected_at?: string
          data_source?: string | null
          demand_score?: number
          growth_rate?: number | null
          id?: string
          region?: string | null
          skill_name: string
        }
        Update: {
          average_salary?: number | null
          collected_at?: string
          data_source?: string | null
          demand_score?: number
          growth_rate?: number | null
          id?: string
          region?: string | null
          skill_name?: string
        }
        Relationships: []
      }
      taxonomy_templates: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_public: boolean
          name: string
          organization_type: string
          template_data: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_public?: boolean
          name: string
          organization_type: string
          template_data: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_public?: boolean
          name?: string
          organization_type?: string
          template_data?: Json
          updated_at?: string
        }
        Relationships: []
      }
      taxonomy_versions: {
        Row: {
          change_reason: string | null
          changes: Json
          created_at: string
          created_by: string | null
          id: string
          taxonomy_id: string
          version_number: number
        }
        Insert: {
          change_reason?: string | null
          changes?: Json
          created_at?: string
          created_by?: string | null
          id?: string
          taxonomy_id: string
          version_number: number
        }
        Update: {
          change_reason?: string | null
          changes?: Json
          created_at?: string
          created_by?: string | null
          id?: string
          taxonomy_id?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "taxonomy_versions_taxonomy_id_fkey"
            columns: ["taxonomy_id"]
            isOneToOne: false
            referencedRelation: "cybersecurity_taxonomy"
            referencedColumns: ["id"]
          },
        ]
      }
      training_modules: {
        Row: {
          category: string
          content_type: string
          content_url: string | null
          created_at: string
          description: string | null
          difficulty_level: number | null
          estimated_duration_minutes: number | null
          id: string
          is_active: boolean | null
          learning_objectives: Json | null
          prerequisites: Json | null
          tags: string[] | null
          title: string
        }
        Insert: {
          category: string
          content_type: string
          content_url?: string | null
          created_at?: string
          description?: string | null
          difficulty_level?: number | null
          estimated_duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          learning_objectives?: Json | null
          prerequisites?: Json | null
          tags?: string[] | null
          title: string
        }
        Update: {
          category?: string
          content_type?: string
          content_url?: string | null
          created_at?: string
          description?: string | null
          difficulty_level?: number | null
          estimated_duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          learning_objectives?: Json | null
          prerequisites?: Json | null
          tags?: string[] | null
          title?: string
        }
        Relationships: []
      }
      user_career_progress: {
        Row: {
          career_path_id: string | null
          completed_certifications: string[] | null
          current_skills: Json | null
          estimated_completion_date: string | null
          id: string
          last_updated: string
          progress_percentage: number | null
          user_id: string
        }
        Insert: {
          career_path_id?: string | null
          completed_certifications?: string[] | null
          current_skills?: Json | null
          estimated_completion_date?: string | null
          id?: string
          last_updated?: string
          progress_percentage?: number | null
          user_id: string
        }
        Update: {
          career_path_id?: string | null
          completed_certifications?: string[] | null
          current_skills?: Json | null
          estimated_completion_date?: string | null
          id?: string
          last_updated?: string
          progress_percentage?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_career_progress_career_path_id_fkey"
            columns: ["career_path_id"]
            isOneToOne: false
            referencedRelation: "career_paths"
            referencedColumns: ["id"]
          },
        ]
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
          ip_address: unknown | null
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
          ip_address?: unknown | null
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
          ip_address?: unknown | null
          page_url?: string | null
          session_duration?: number | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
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
      user_training_progress: {
        Row: {
          completed_at: string | null
          id: string
          last_accessed: string | null
          module_id: string
          progress_percentage: number | null
          quiz_score: number | null
          status: string
          time_spent_minutes: number | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          id?: string
          last_accessed?: string | null
          module_id: string
          progress_percentage?: number | null
          quiz_score?: number | null
          status?: string
          time_spent_minutes?: number | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          last_accessed?: string | null
          module_id?: string
          progress_percentage?: number | null
          quiz_score?: number | null
          status?: string
          time_spent_minutes?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_training_progress_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      voice_agent_interactions: {
        Row: {
          agent_id: string | null
          anonymous_user_id: string | null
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
          anonymous_user_id?: string | null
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
          anonymous_user_id?: string | null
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
        Relationships: [
          {
            foreignKeyName: "voice_agent_interactions_anonymous_user_id_fkey"
            columns: ["anonymous_user_id"]
            isOneToOne: false
            referencedRelation: "anonymous_users"
            referencedColumns: ["id"]
          },
        ]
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
          new_role: Database["public"]["Enums"]["app_role"]
          target_user_id: string
        }
        Returns: boolean
      }
      check_application_rate_limit: {
        Args: {
          p_block_minutes?: number
          p_identifier: string
          p_job_id: string
          p_max_attempts?: number
          p_window_minutes?: number
        }
        Returns: boolean
      }
      check_application_submission_rate_limit: {
        Args: {
          p_block_hours?: number
          p_email: string
          p_ip_address?: unknown
          p_max_submissions?: number
          p_window_hours?: number
        }
        Returns: boolean
      }
      check_company_profile_api_rate_limit: {
        Args: {
          p_block_minutes?: number
          p_identifier: string
          p_max_requests?: number
          p_window_minutes?: number
        }
        Returns: boolean
      }
      check_company_profile_rate_limit: {
        Args: {
          p_block_minutes?: number
          p_identifier: string
          p_max_requests?: number
          p_window_minutes?: number
        }
        Returns: boolean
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
      check_enhanced_application_rate_limit: {
        Args: {
          p_block_hours?: number
          p_email: string
          p_ip_address?: unknown
          p_max_submissions?: number
          p_window_hours?: number
        }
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
      current_user_has_admin_role: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      generate_api_key: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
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
      get_current_user_role_secure: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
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
        Args:
          | { p_ip_address?: unknown; p_limit?: number; p_offset?: number }
          | { p_limit?: number; p_offset?: number }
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
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      remove_user_role: {
        Args: {
          role_to_remove: Database["public"]["Enums"]["app_role"]
          target_user_id: string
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
          is_valid: boolean
          key_id: string
          permissions: Json
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "hr"
        | "candidate"
        | "employer"
        | "unauthorized"
        | "jobseeker"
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
      app_role: [
        "admin",
        "hr",
        "candidate",
        "employer",
        "unauthorized",
        "jobseeker",
      ],
    },
  },
} as const
