export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type ProfileRole = "candidate" | "employer" | "admin";
export type EmployerVerificationStatus = "pending" | "verified" | "rejected";
export type JobStatus = "pending" | "approved" | "rejected" | "expired";
export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "shortlisted"
  | "interview"
  | "selected"
  | "rejected";

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        {
          id: string;
          role: ProfileRole;
          full_name: string;
          phone: string | null;
          created_at: string;
        },
        {
          id: string;
          role?: ProfileRole;
          full_name?: string;
          phone?: string | null;
          created_at?: string;
        }
      >;
      employers: Table<
        {
          id: string;
          profile_id: string;
          company_name: string;
          address: string | null;
          contact_name: string | null;
          contact_email: string | null;
          gstin: string | null;
          website: string | null;
          verification_status: EmployerVerificationStatus;
          rejection_reason: string | null;
          created_at: string;
        },
        {
          id?: string;
          profile_id: string;
          company_name: string;
          address?: string | null;
          contact_name?: string | null;
          contact_email?: string | null;
          gstin?: string | null;
          website?: string | null;
          verification_status?: EmployerVerificationStatus;
          rejection_reason?: string | null;
          created_at?: string;
        }
      >;
      jobs: Table<
        {
          id: string;
          employer_id: string;
          title: string;
          description: string;
          category: string;
          location: string;
          employment_type: string;
          salary_min: number | null;
          salary_max: number | null;
          status: JobStatus;
          rejection_reason: string | null;
          expires_at: string;
          featured_until: string | null;
          created_at: string;
        },
        {
          id?: string;
          employer_id: string;
          title: string;
          description: string;
          category: string;
          location: string;
          employment_type: string;
          salary_min?: number | null;
          salary_max?: number | null;
          status?: JobStatus;
          rejection_reason?: string | null;
          expires_at: string;
          featured_until?: string | null;
          created_at?: string;
        }
      >;
      applications: Table<
        {
          id: string;
          job_id: string;
          candidate_id: string;
          status: ApplicationStatus;
          created_at: string;
        },
        {
          id?: string;
          job_id: string;
          candidate_id: string;
          status?: ApplicationStatus;
          created_at?: string;
        }
      >;
      resumes: Table<
        {
          id: string;
          candidate_id: string;
          storage_path: string;
          original_name: string | null;
          uploaded_at: string;
        },
        {
          id?: string;
          candidate_id: string;
          storage_path: string;
          original_name?: string | null;
          uploaded_at?: string;
        }
      >;
      audit_logs: Table<
        {
          id: number;
          actor_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          details: Json;
          created_at: string;
        },
        {
          id?: never;
          actor_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          details?: Json;
          created_at?: string;
        }
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      is_employer_verified: { Args: { p_employer_id: string }; Returns: boolean };
      is_job_open_to_apply: { Args: { p_job_id: string }; Returns: boolean };
      approve_employer: {
        Args: { p_employer_id: string; p_approve: boolean; p_reason?: string | null };
        Returns: string;
      };
      approve_job: {
        Args: { p_job_id: string; p_approve: boolean; p_reason?: string | null };
        Returns: string;
      };
      admin_transition_application_status: {
        Args: { p_application_id: string; p_new_status: string; p_reason: string | null };
        Returns: string;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
