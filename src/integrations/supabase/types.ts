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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      clinician_ai_analyses: {
        Row: {
          case_id: string
          clinician_id: string
          created_at: string
          id: string
          model: string
          patient_id: string
          sections: NonNullable<Json>
          sources: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          case_id: string
          clinician_id: string
          created_at?: string
          id?: string
          model: string
          patient_id: string
          sections: NonNullable<Json>
          sources: NonNullable<Json>
        }
        Update: {
          case_id?: string
          clinician_id?: string
          created_at?: string
          id?: string
          model?: string
          patient_id?: string
          sections?: NonNullable<Json>
          sources?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "clinician_ai_analyses_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinician_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_ai_analyses_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_ai_feedback: {
        Row: {
          analysis_id: string
          clinician_id: string
          created_at: string
          id: string
          item_index: number
          rating: string
          section: string
        }
        ComputedFields: never
        Insert: {
          analysis_id: string
          clinician_id: string
          created_at?: string
          id?: string
          item_index?: number
          rating: string
          section: string
        }
        Update: {
          analysis_id?: string
          clinician_id?: string
          created_at?: string
          id?: string
          item_index?: number
          rating?: string
          section?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_ai_feedback_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "clinician_ai_analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_audit_events: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: string
          patient_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string
          created_at?: string
          id?: string
          patient_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: string
          patient_id?: string | null
        }
        Relationships: []
      }
      clinician_case_updates: {
        Row: {
          case_id: string
          content: string
          created_at: string
          event_date: string
          event_type: string
          id: string
          patient_id: string
          recorded_by: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          content: string
          created_at?: string
          event_date: string
          event_type: string
          id?: string
          patient_id: string
          recorded_by?: string
        }
        Update: {
          case_id?: string
          content?: string
          created_at?: string
          event_date?: string
          event_type?: string
          id?: string
          patient_id?: string
          recorded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_case_updates_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinician_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_case_updates_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_cases: {
        Row: {
          archived: boolean
          category: string
          created_at: string
          created_by: string
          follow_up_date: string | null
          id: string
          opened_date: string
          outcomes: string
          patient_id: string
          summary: string
          title: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          category: string
          created_at?: string
          created_by?: string
          follow_up_date?: string | null
          id?: string
          opened_date: string
          outcomes?: string
          patient_id: string
          summary?: string
          title: string
        }
        Update: {
          archived?: boolean
          category?: string
          created_at?: string
          created_by?: string
          follow_up_date?: string | null
          id?: string
          opened_date?: string
          outcomes?: string
          patient_id?: string
          summary?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_cases_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_checkins: {
        Row: {
          case_id: string | null
          created_at: string
          id: string
          observation_date: string
          observations: string
          patient_id: string
          ratings: NonNullable<Json>
          recorded_by: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          created_at?: string
          id?: string
          observation_date: string
          observations?: string
          patient_id: string
          ratings?: NonNullable<Json>
          recorded_by?: string
        }
        Update: {
          case_id?: string | null
          created_at?: string
          id?: string
          observation_date?: string
          observations?: string
          patient_id?: string
          ratings?: NonNullable<Json>
          recorded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_checkins_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinician_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_checkins_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_consents: {
        Row: {
          acknowledged_at: string
          clinician_id: string
          id: string
          patient_id: string
          revoked_at: string | null
          scope: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string
          clinician_id: string
          id?: string
          patient_id: string
          revoked_at?: string | null
          scope?: string
        }
        Update: {
          acknowledged_at?: string
          clinician_id?: string
          id?: string
          patient_id?: string
          revoked_at?: string | null
          scope?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_consents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_deletion_requests: {
        Row: {
          created_at: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      clinician_documents: {
        Row: {
          archived: boolean
          case_id: string
          created_at: string
          document_date: string
          file_name: string
          id: string
          is_test: boolean
          note: string
          patient_id: string
          storage_path: string
          tags: string[]
          treatment_id: string | null
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          case_id: string
          created_at?: string
          document_date: string
          file_name: string
          id?: string
          is_test?: boolean
          note?: string
          patient_id: string
          storage_path: string
          tags?: string[]
          treatment_id?: string | null
          uploaded_by?: string
        }
        Update: {
          archived?: boolean
          case_id?: string
          created_at?: string
          document_date?: string
          file_name?: string
          id?: string
          is_test?: boolean
          note?: string
          patient_id?: string
          storage_path?: string
          tags?: string[]
          treatment_id?: string | null
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinician_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_documents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_documents_treatment_id_fkey"
            columns: ["treatment_id"]
            isOneToOne: false
            referencedRelation: "clinician_treatments"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_notes: {
        Row: {
          case_id: string | null
          content: string
          created_at: string
          id: string
          patient_id: string
          photo_a: string | null
          photo_b: string | null
          recorded_by: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          content: string
          created_at?: string
          id?: string
          patient_id: string
          photo_a?: string | null
          photo_b?: string | null
          recorded_by?: string
        }
        Update: {
          case_id?: string | null
          content?: string
          created_at?: string
          id?: string
          patient_id?: string
          photo_a?: string | null
          photo_b?: string | null
          recorded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_notes_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinician_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_notes_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_notes_photo_a_fkey"
            columns: ["photo_a"]
            isOneToOne: false
            referencedRelation: "clinician_photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_notes_photo_b_fkey"
            columns: ["photo_b"]
            isOneToOne: false
            referencedRelation: "clinician_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_patient_access: {
        Row: {
          clinician_id: string
          patient_id: string
        }
        ComputedFields: never
        Insert: {
          clinician_id: string
          patient_id: string
        }
        Update: {
          clinician_id?: string
          patient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_patient_access_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_patients: {
        Row: {
          archived: boolean
          concern: string
          consultation_date: string
          created_at: string
          display_name: string
          follow_up_date: string | null
          id: string
          is_test: boolean
          owner_id: string
          routine: string
          symptoms: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          concern: string
          consultation_date: string
          created_at?: string
          display_name: string
          follow_up_date?: string | null
          id?: string
          is_test?: boolean
          owner_id: string
          routine?: string
          symptoms?: string
        }
        Update: {
          archived?: boolean
          concern?: string
          consultation_date?: string
          created_at?: string
          display_name?: string
          follow_up_date?: string | null
          id?: string
          is_test?: boolean
          owner_id?: string
          routine?: string
          symptoms?: string
        }
        Relationships: []
      }
      clinician_photos: {
        Row: {
          archived: boolean
          capture_date: string
          case_id: string | null
          created_at: string
          facial_view: string
          id: string
          label: string
          note: string
          patient_id: string
          session_name: string
          storage_path: string
          tags: string[]
          treatment_id: string | null
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          capture_date: string
          case_id?: string | null
          created_at?: string
          facial_view: string
          id?: string
          label?: string
          note?: string
          patient_id: string
          session_name?: string
          storage_path: string
          tags?: string[]
          treatment_id?: string | null
          uploaded_by?: string
        }
        Update: {
          archived?: boolean
          capture_date?: string
          case_id?: string | null
          created_at?: string
          facial_view?: string
          id?: string
          label?: string
          note?: string
          patient_id?: string
          session_name?: string
          storage_path?: string
          tags?: string[]
          treatment_id?: string | null
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_photos_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinician_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_photos_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_photos_treatment_id_fkey"
            columns: ["treatment_id"]
            isOneToOne: false
            referencedRelation: "clinician_treatments"
            referencedColumns: ["id"]
          },
        ]
      }
      clinician_profiles: {
        Row: {
          clinic_name: string
          country: string
          full_name: string
          privacy_acknowledged_at: string
          professional_email: string
          professional_role: string
          test_only_acknowledged_at: string
          user_id: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          clinic_name?: string
          country: string
          full_name: string
          privacy_acknowledged_at?: string
          professional_email: string
          professional_role: string
          test_only_acknowledged_at?: string
          user_id: string
          verification_status?: string
        }
        Update: {
          clinic_name?: string
          country?: string
          full_name?: string
          privacy_acknowledged_at?: string
          professional_email?: string
          professional_role?: string
          test_only_acknowledged_at?: string
          user_id?: string
          verification_status?: string
        }
        Relationships: []
      }
      clinician_treatments: {
        Row: {
          case_id: string | null
          created_at: string
          end_date: string | null
          follow_up_date: string | null
          id: string
          name: string
          notes: string
          patient_id: string
          procedure_type: string
          recorded_by: string
          start_date: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          created_at?: string
          end_date?: string | null
          follow_up_date?: string | null
          id?: string
          name: string
          notes?: string
          patient_id: string
          procedure_type?: string
          recorded_by?: string
          start_date: string
        }
        Update: {
          case_id?: string | null
          created_at?: string
          end_date?: string | null
          follow_up_date?: string | null
          id?: string
          name?: string
          notes?: string
          patient_id?: string
          procedure_type?: string
          recorded_by?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinician_treatments_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "clinician_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinician_treatments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "clinician_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      community_profiles: {
        Row: {
          bio: string
          created_at: string
          display_name: string
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          bio?: string
          created_at?: string
          display_name: string
          user_id: string
          username: string
        }
        Update: {
          bio?: string
          created_at?: string
          display_name?: string
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      email_leads: {
        Row: {
          created_at: string
          email: string
          experience_type: string
          id: string
          referred_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          experience_type: string
          id?: string
          referred_by?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          experience_type?: string
          id?: string
          referred_by?: string | null
        }
        Relationships: []
      }
      experiment_events: {
        Row: {
          created_at: string
          event_name: string
          experience_type: string
          id: string
          referral_code: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_name: string
          experience_type: string
          id?: string
          referral_code?: string | null
          session_id: string
        }
        Update: {
          created_at?: string
          event_name?: string
          experience_type?: string
          id?: string
          referral_code?: string | null
          session_id?: string
        }
        Relationships: []
      }
      forum_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "forum_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      forum_categories: {
        Row: {
          description: string
          id: string
          name: string
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          description?: string
          id?: string
          name: string
          slug: string
          sort?: number
        }
        Update: {
          description?: string
          id?: string
          name?: string
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      forum_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          parent_id: string | null
          post_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          parent_id?: string | null
          post_id: string
          status?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          parent_id?: string | null
          post_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "forum_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "forum_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_moderation_actions: {
        Row: {
          action: string
          comment_id: string | null
          created_at: string
          id: string
          moderator_id: string
          note: string
          post_id: string | null
          report_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          comment_id?: string | null
          created_at?: string
          id?: string
          moderator_id: string
          note?: string
          post_id?: string | null
          report_id?: string | null
        }
        Update: {
          action?: string
          comment_id?: string | null
          created_at?: string
          id?: string
          moderator_id?: string
          note?: string
          post_id?: string | null
          report_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "forum_moderation_actions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "forum_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_moderation_actions_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "forum_moderation_actions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_moderation_actions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "forum_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_posts: {
        Row: {
          author_id: string
          body: string
          category_id: string
          created_at: string
          id: string
          image_path: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          category_id: string
          created_at?: string
          id?: string
          image_path?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          category_id?: string
          created_at?: string
          id?: string
          image_path?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "forum_posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "forum_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_reactions: {
        Row: {
          comment_id: string | null
          created_at: string
          id: string
          kind: string
          post_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id?: string | null
          created_at?: string
          id?: string
          kind: string
          post_id?: string | null
          user_id: string
        }
        Update: {
          comment_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          post_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_reactions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "forum_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      forum_reports: {
        Row: {
          comment_id: string | null
          created_at: string
          details: string
          id: string
          post_id: string | null
          reason: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          comment_id?: string | null
          created_at?: string
          details?: string
          id?: string
          post_id?: string | null
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          comment_id?: string | null
          created_at?: string
          details?: string
          id?: string
          post_id?: string | null
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_reports_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "forum_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      forum_request_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      hair_consultations: {
        Row: {
          answers: NonNullable<Json>
          contact_skipped: boolean
          created_at: string
          expires_at: string
          id: string
          result: NonNullable<Json>
          salon_id: string
          secret_hash: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          contact_skipped?: boolean
          created_at?: string
          expires_at?: string
          id?: string
          result: NonNullable<Json>
          salon_id: string
          secret_hash: string
        }
        Update: {
          answers?: NonNullable<Json>
          contact_skipped?: boolean
          created_at?: string
          expires_at?: string
          id?: string
          result?: NonNullable<Json>
          salon_id?: string
          secret_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "hair_consultations_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "hair_salons"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_product_references: {
        Row: {
          brand: string
          category: string | null
          description: string
          id: string
          intended_use: string
          kind: string
          name: string
          product_identifier: string
          reference_key: string
          source_url: string
          suitability: NonNullable<Json>
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          brand: string
          category?: string | null
          description?: string
          id?: string
          intended_use: string
          kind: string
          name: string
          product_identifier?: string
          reference_key: string
          source_url?: string
          suitability?: NonNullable<Json>
          verified?: boolean
        }
        Update: {
          brand?: string
          category?: string | null
          description?: string
          id?: string
          intended_use?: string
          kind?: string
          name?: string
          product_identifier?: string
          reference_key?: string
          source_url?: string
          suitability?: NonNullable<Json>
          verified?: boolean
        }
        Relationships: []
      }
      hair_request_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      hair_salon_admins: {
        Row: {
          salon_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          salon_id: string
          user_id: string
        }
        Update: {
          salon_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hair_salon_admins_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "hair_salons"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_salon_events: {
        Row: {
          concern: string | null
          created_at: string
          event: string
          id: string
          product_id: string | null
          salon_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          concern?: string | null
          created_at?: string
          event: string
          id?: string
          product_id?: string | null
          salon_id: string
          session_id: string
        }
        Update: {
          concern?: string | null
          created_at?: string
          event?: string
          id?: string
          product_id?: string | null
          salon_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hair_salon_events_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "hair_salon_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hair_salon_events_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "hair_salons"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_salon_leads: {
        Row: {
          consent_evidence: NonNullable<Json>
          consent_notice_version: string
          consent_source: string
          consultation_answers: NonNullable<Json>
          consultation_consent_timestamp: string
          consultation_data_sharing_consent: boolean
          created_at: string
          email: string
          email_marketing_consent: boolean
          email_marketing_consent_timestamp: string | null
          email_marketing_opted_out_at: string | null
          first_name: string
          hair_profile_id: string
          id: string
          lead_status: string
          phone_number: string
          salon_id: string
          sms_marketing_consent: boolean
          sms_marketing_consent_timestamp: string | null
        }
        ComputedFields: never
        Insert: {
          consent_evidence: NonNullable<Json>
          consent_notice_version: string
          consent_source: string
          consultation_answers: NonNullable<Json>
          consultation_consent_timestamp?: string
          consultation_data_sharing_consent?: boolean
          created_at?: string
          email: string
          email_marketing_consent?: boolean
          email_marketing_consent_timestamp?: string | null
          email_marketing_opted_out_at?: string | null
          first_name: string
          hair_profile_id: string
          id?: string
          lead_status?: string
          phone_number: string
          salon_id: string
          sms_marketing_consent?: boolean
          sms_marketing_consent_timestamp?: string | null
        }
        Update: {
          consent_evidence?: NonNullable<Json>
          consent_notice_version?: string
          consent_source?: string
          consultation_answers?: NonNullable<Json>
          consultation_consent_timestamp?: string
          consultation_data_sharing_consent?: boolean
          created_at?: string
          email?: string
          email_marketing_consent?: boolean
          email_marketing_consent_timestamp?: string | null
          email_marketing_opted_out_at?: string | null
          first_name?: string
          hair_profile_id?: string
          id?: string
          lead_status?: string
          phone_number?: string
          salon_id?: string
          sms_marketing_consent?: boolean
          sms_marketing_consent_timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hair_salon_leads_hair_profile_id_fkey"
            columns: ["hair_profile_id"]
            isOneToOne: true
            referencedRelation: "hair_consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hair_salon_leads_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "hair_salons"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_salon_products: {
        Row: {
          active: boolean
          available: boolean
          brand: string
          concerns: string[]
          description: string
          enabled: boolean
          function: string
          id: string
          image_source: string
          image_url: string
          name: string
          price: string
          purchase_url: string
          reference_id: string | null
          salon_id: string
          size: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          available?: boolean
          brand: string
          concerns?: string[]
          description?: string
          enabled?: boolean
          function: string
          id?: string
          image_source?: string
          image_url?: string
          name: string
          price?: string
          purchase_url?: string
          reference_id?: string | null
          salon_id: string
          size?: string
          verified?: boolean
        }
        Update: {
          active?: boolean
          available?: boolean
          brand?: string
          concerns?: string[]
          description?: string
          enabled?: boolean
          function?: string
          id?: string
          image_source?: string
          image_url?: string
          name?: string
          price?: string
          purchase_url?: string
          reference_id?: string | null
          salon_id?: string
          size?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "hair_salon_products_reference_id_fkey"
            columns: ["reference_id"]
            isOneToOne: false
            referencedRelation: "hair_product_references"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hair_salon_products_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "hair_salons"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_salons: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          settings: NonNullable<Json>
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          settings?: NonNullable<Json>
          slug: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          settings?: NonNullable<Json>
          slug?: string
        }
        Relationships: []
      }
      locked_analyses: {
        Row: {
          created_at: string
          id: string
          kind: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          result: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          result?: NonNullable<Json>
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          environment: string
          id: string
          kind: string
          price_id: string | null
          pricing_group: string
          stripe_object_id: string
          stripe_subscription_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency: string
          environment: string
          id?: string
          kind: string
          price_id?: string | null
          pricing_group?: string
          stripe_object_id: string
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          kind?: string
          price_id?: string | null
          pricing_group?: string
          stripe_object_id?: string
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          affiliate_url: string | null
          approx_price: number | null
          best_for: string
          brand: string
          category: string
          concerns: string[]
          coverage: string
          created_at: string
          finish: string
          fragrance_free: boolean | null
          id: string
          image_url: string | null
          irritation_notes: string
          key_ingredients: string[]
          name: string
          normal_url: string | null
          normalized_key: string | null
          price_tier: number
          purpose: string
          rank: number
          shades: string[]
          sponsored: boolean
          subcategory: string
          verification_note: string
          verification_status: string
          why: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          affiliate_url?: string | null
          approx_price?: number | null
          best_for?: string
          brand: string
          category: string
          concerns?: string[]
          coverage?: string
          created_at?: string
          finish?: string
          fragrance_free?: boolean | null
          id?: string
          image_url?: string | null
          irritation_notes?: string
          key_ingredients?: string[]
          name: string
          normal_url?: string | null
          normalized_key?: never
          price_tier: number
          purpose?: string
          rank?: number
          shades?: string[]
          sponsored?: boolean
          subcategory?: string
          verification_note?: string
          verification_status?: string
          why?: string
        }
        Update: {
          active?: boolean
          affiliate_url?: string | null
          approx_price?: number | null
          best_for?: string
          brand?: string
          category?: string
          concerns?: string[]
          coverage?: string
          created_at?: string
          finish?: string
          fragrance_free?: boolean | null
          id?: string
          image_url?: string | null
          irritation_notes?: string
          key_ingredients?: string[]
          name?: string
          normal_url?: string | null
          normalized_key?: never
          price_tier?: number
          purpose?: string
          rank?: number
          shades?: string[]
          sponsored?: boolean
          subcategory?: string
          verification_note?: string
          verification_status?: string
          why?: string
        }
        Relationships: []
      }
      rosie_conversations: {
        Row: {
          created_at: string
          messages: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          messages?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          messages?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      skin_photos: {
        Row: {
          created_at: string
          device_hash: string
          id: string
          lang: string
          path: string
          score: number | null
          summary: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_hash: string
          id?: string
          lang?: string
          path: string
          score?: number | null
          summary?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_hash?: string
          id?: string
          lang?: string
          path?: string
          score?: number | null
          summary?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          pricing_group: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment: string
          id?: string
          price_id: string
          pricing_group: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          pricing_group?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      suspicious_account_records: {
        Row: {
          account_created_at: string
          email: string
          email_confirmed_at: string | null
          evidence: NonNullable<Json>
          id: string
          last_sign_in_at: string | null
          reason: string
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_created_at: string
          email: string
          email_confirmed_at?: string | null
          evidence?: NonNullable<Json>
          id?: string
          last_sign_in_at?: string | null
          reason: string
          recorded_at?: string
          user_id: string
        }
        Update: {
          account_created_at?: string
          email?: string
          email_confirmed_at?: string | null
          evidence?: NonNullable<Json>
          id?: string
          last_sign_in_at?: string | null
          reason?: string
          recorded_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_plans: {
        Row: {
          created_at: string
          environment: string
          plan: string
          plus_expires_at: string | null
          plus_started_at: string | null
          stripe_customer_id: string | null
          stripe_session_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          environment?: string
          plan?: string
          plus_expires_at?: string | null
          plus_started_at?: string | null
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          environment?: string
          plan?: string
          plus_expires_at?: string | null
          plus_started_at?: string | null
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_clinician_patient: { Args: { p_id: string }; Returns: boolean }
      create_clinician_patient: {
        Args: {
          p_concern: string
          p_consent: boolean
          p_date: string
          p_follow: string
          p_name: string
          p_test: boolean
        }
        Returns: string
      }
      enroll_clinician: {
        Args: {
          p_clinic: string
          p_country: string
          p_name: string
          p_privacy: boolean
          p_role: string
          p_test: boolean
        }
        Returns: undefined
      }
      forum_consume_limit: {
        Args: { k: string; max_requests: number; seconds: number }
        Returns: boolean
      }
      hair_consume_limit: {
        Args: { k: string; max_requests: number; seconds: number }
        Returns: boolean
      }
      has_active_pro: {
        Args: { _env: string; _user_id: string }
        Returns: boolean
      }
      is_clinician: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_forum_moderator: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_hair_salon_admin: { Args: { sid: string }; Returns: boolean }
      record_consumer_choice: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
