export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      cities: {
        Row: {
          country_id: string;
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          state_id: string;
          updated_at: string | null;
        };
        Insert: {
          country_id: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          state_id: string;
          updated_at?: string | null;
        };
        Update: {
          country_id?: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          state_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey";
            columns: ["country_id"];
            isOneToOne: false;
            referencedRelation: "countries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cities_state_id_fkey";
            columns: ["state_id"];
            isOneToOne: false;
            referencedRelation: "states";
            referencedColumns: ["id"];
          },
        ];
      };
      companies: {
        Row: {
          brand_color: string | null;
          created_at: string | null;
          description: string | null;
          headquarters_country_id: string | null;
          id: string;
          is_active: boolean | null;
          logo_url: string | null;
          name: string;
          parent_company: string | null;
          short_name: string | null;
          slug: string;
          updated_at: string | null;
          website: string | null;
        };
        Insert: {
          brand_color?: string | null;
          created_at?: string | null;
          description?: string | null;
          headquarters_country_id?: string | null;
          id?: string;
          is_active?: boolean | null;
          logo_url?: string | null;
          name: string;
          parent_company?: string | null;
          short_name?: string | null;
          slug: string;
          updated_at?: string | null;
          website?: string | null;
        };
        Update: {
          brand_color?: string | null;
          created_at?: string | null;
          description?: string | null;
          headquarters_country_id?: string | null;
          id?: string;
          is_active?: boolean | null;
          logo_url?: string | null;
          name?: string;
          parent_company?: string | null;
          short_name?: string | null;
          slug?: string;
          updated_at?: string | null;
          website?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "companies_headquarters_country_id_fkey";
            columns: ["headquarters_country_id"];
            isOneToOne: false;
            referencedRelation: "countries";
            referencedColumns: ["id"];
          },
        ];
      };
      company_available_fuels: {
        Row: {
          company_id: string;
          created_at: string | null;
          fuel_type_id: string;
          id: string;
          is_active: boolean | null;
          is_featured: boolean | null;
        };
        Insert: {
          company_id: string;
          created_at?: string | null;
          fuel_type_id: string;
          id?: string;
          is_active?: boolean | null;
          is_featured?: boolean | null;
        };
        Update: {
          company_id?: string;
          created_at?: string | null;
          fuel_type_id?: string;
          id?: string;
          is_active?: boolean | null;
          is_featured?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "company_available_fuels_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "company_available_fuels_fuel_type_id_fkey";
            columns: ["fuel_type_id"];
            isOneToOne: false;
            referencedRelation: "fuel_types";
            referencedColumns: ["id"];
          },
        ];
      };
      countries: {
        Row: {
          created_at: string | null;
          currency_code: string;
          currency_symbol: string;
          flag_emoji: string | null;
          id: string;
          is_active: boolean;
          iso_code: string;
          name: string;
          phone_code: string | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          currency_code: string;
          currency_symbol: string;
          flag_emoji?: string | null;
          id?: string;
          is_active?: boolean;
          iso_code: string;
          name: string;
          phone_code?: string | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          currency_code?: string;
          currency_symbol?: string;
          flag_emoji?: string | null;
          id?: string;
          is_active?: boolean;
          iso_code?: string;
          name?: string;
          phone_code?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      edits: {
        Row: {
          created_at: string | null;
          field_name: string;
          id: string;
          new_value: string;
          old_value: string | null;
          pump_id: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          field_name: string;
          id?: string;
          new_value: string;
          old_value?: string | null;
          pump_id: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          field_name?: string;
          id?: string;
          new_value?: string;
          old_value?: string | null;
          pump_id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "edits_pump_id_fkey";
            columns: ["pump_id"];
            isOneToOne: false;
            referencedRelation: "pumps";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "edits_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "edits_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      fuel_availability_votes: {
        Row: {
          created_at: string | null;
          fuel_type_id: string;
          id: string;
          pump_id: string;
          updated_at: string | null;
          user_id: string;
          vote: string;
        };
        Insert: {
          created_at?: string | null;
          fuel_type_id: string;
          id?: string;
          pump_id: string;
          updated_at?: string | null;
          user_id: string;
          vote: string;
        };
        Update: {
          created_at?: string | null;
          fuel_type_id?: string;
          id?: string;
          pump_id?: string;
          updated_at?: string | null;
          user_id?: string;
          vote?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fuel_availability_votes_fuel_type_id_fkey";
            columns: ["fuel_type_id"];
            isOneToOne: false;
            referencedRelation: "fuel_types";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fuel_availability_votes_pump_id_fkey";
            columns: ["pump_id"];
            isOneToOne: false;
            referencedRelation: "pumps";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fuel_availability_votes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      fuel_categories: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_order: number | null;
          id: string;
          name: string;
          slug: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_order?: number | null;
          id?: string;
          name: string;
          slug: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_order?: number | null;
          id?: string;
          name?: string;
          slug?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      fuel_prices: {
        Row: {
          company_id: string;
          country_id: string;
          created_at: string;
          effective_from: string;
          fuel_type_id: string;
          id: string;
          price: number;
          state_id: string;
          updated_by: string | null;
        };
        Insert: {
          company_id: string;
          country_id: string;
          created_at?: string;
          effective_from?: string;
          fuel_type_id: string;
          id?: string;
          price: number;
          state_id: string;
          updated_by?: string | null;
        };
        Update: {
          company_id?: string;
          country_id?: string;
          created_at?: string;
          effective_from?: string;
          fuel_type_id?: string;
          id?: string;
          price?: number;
          state_id?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fuel_prices_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fuel_prices_country_id_fkey";
            columns: ["country_id"];
            isOneToOne: false;
            referencedRelation: "countries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fuel_prices_fuel_type_id_fkey";
            columns: ["fuel_type_id"];
            isOneToOne: false;
            referencedRelation: "fuel_types";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fuel_prices_state_id_fkey";
            columns: ["state_id"];
            isOneToOne: false;
            referencedRelation: "states";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fuel_prices_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      fuel_types: {
        Row: {
          badge_color: string | null;
          created_at: string | null;
          description: string | null;
          display_order: number | null;
          ethanol_percentage: number | null;
          fuel_category_id: string;
          fuel_code: string | null;
          id: string;
          is_active: boolean | null;
          is_premium: boolean | null;
          name: string;
          octane_rating: number | null;
          slug: string;
          updated_at: string | null;
        };
        Insert: {
          badge_color?: string | null;
          created_at?: string | null;
          description?: string | null;
          display_order?: number | null;
          ethanol_percentage?: number | null;
          fuel_category_id: string;
          fuel_code?: string | null;
          id?: string;
          is_active?: boolean | null;
          is_premium?: boolean | null;
          name: string;
          octane_rating?: number | null;
          slug: string;
          updated_at?: string | null;
        };
        Update: {
          badge_color?: string | null;
          created_at?: string | null;
          description?: string | null;
          display_order?: number | null;
          ethanol_percentage?: number | null;
          fuel_category_id?: string;
          fuel_code?: string | null;
          id?: string;
          is_active?: boolean | null;
          is_premium?: boolean | null;
          name?: string;
          octane_rating?: number | null;
          slug?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fuel_types_fuel_category_id_fkey";
            columns: ["fuel_category_id"];
            isOneToOne: false;
            referencedRelation: "fuel_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          body: string;
          created_at: string | null;
          id: string;
          is_read: boolean | null;
          title: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string | null;
          id?: string;
          is_read?: boolean | null;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string | null;
          id?: string;
          is_read?: boolean | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      photos: {
        Row: {
          approved: boolean | null;
          caption: string | null;
          created_at: string | null;
          id: string;
          is_cover: boolean | null;
          pump_id: string;
          storage_path: string;
          uploaded_by: string | null;
        };
        Insert: {
          approved?: boolean | null;
          caption?: string | null;
          created_at?: string | null;
          id?: string;
          is_cover?: boolean | null;
          pump_id: string;
          storage_path: string;
          uploaded_by?: string | null;
        };
        Update: {
          approved?: boolean | null;
          caption?: string | null;
          created_at?: string | null;
          id?: string;
          is_cover?: boolean | null;
          pump_id?: string;
          storage_path?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "photos_pump_id_fkey";
            columns: ["pump_id"];
            isOneToOne: false;
            referencedRelation: "pumps";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "photos_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      pump_fuels: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          fuel_type_id: string;
          id: string;
          pump_id: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          fuel_type_id: string;
          id?: string;
          pump_id: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          fuel_type_id?: string;
          id?: string;
          pump_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "pump_fuels_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pump_fuels_fuel_type_id_fkey";
            columns: ["fuel_type_id"];
            isOneToOne: false;
            referencedRelation: "fuel_types";
            referencedColumns: ["id"];
          },
        ];
      };
      pump_services: {
        Row: {
          id: string;
          pump_id: string;
          service_id: string;
        };
        Insert: {
          id?: string;
          pump_id: string;
          service_id: string;
        };
        Update: {
          id?: string;
          pump_id?: string;
          service_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pump_services_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      pumps: {
        Row: {
          added_by: string | null;
          address: string;
          city_id: string;
          company_id: string;
          country_id: string;
          cover_photo_url: string | null;
          created_at: string;
          description: string | null;
          google_place_id: string | null;
          id: string;
          is_active: boolean;
          last_activity_at: string | null;
          latitude: number;
          longitude: number;
          map_provider: string;
          name: string;
          phone: string | null;
          postal_code: string | null;
          slug: string | null;
          state_id: string;
          status: string;
          updated_at: string;
          verified_at: string | null;
          verified_by: string | null;
          website: string | null;
        };
        Insert: {
          added_by?: string | null;
          address: string;
          city_id: string;
          company_id: string;
          country_id: string;
          cover_photo_url?: string | null;
          created_at?: string;
          description?: string | null;
          google_place_id?: string | null;
          id?: string;
          is_active?: boolean;
          last_activity_at?: string | null;
          latitude: number;
          longitude: number;
          map_provider?: string;
          name: string;
          phone?: string | null;
          postal_code?: string | null;
          slug?: string | null;
          state_id: string;
          status?: string;
          updated_at?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          website?: string | null;
        };
        Update: {
          added_by?: string | null;
          address?: string;
          city_id?: string;
          company_id?: string;
          country_id?: string;
          cover_photo_url?: string | null;
          created_at?: string;
          description?: string | null;
          google_place_id?: string | null;
          id?: string;
          is_active?: boolean;
          last_activity_at?: string | null;
          latitude?: number;
          longitude?: number;
          map_provider?: string;
          name?: string;
          phone?: string | null;
          postal_code?: string | null;
          slug?: string | null;
          state_id?: string;
          status?: string;
          updated_at?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          website?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "pumps_added_by_fkey";
            columns: ["added_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pumps_city_id_fkey";
            columns: ["city_id"];
            isOneToOne: false;
            referencedRelation: "cities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pumps_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pumps_country_id_fkey";
            columns: ["country_id"];
            isOneToOne: false;
            referencedRelation: "countries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pumps_state_id_fkey";
            columns: ["state_id"];
            isOneToOne: false;
            referencedRelation: "states";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pumps_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          pump_id: string;
          report_type: string;
          reported_by: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          pump_id: string;
          report_type: string;
          reported_by?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          pump_id?: string;
          report_type?: string;
          reported_by?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reports_pump_id_fkey";
            columns: ["pump_id"];
            isOneToOne: false;
            referencedRelation: "pumps";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_reported_by_fkey";
            columns: ["reported_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_pumps: {
        Row: {
          created_at: string | null;
          id: string;
          pump_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          pump_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          pump_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "saved_pumps_pump_id_fkey";
            columns: ["pump_id"];
            isOneToOne: false;
            referencedRelation: "pumps";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saved_pumps_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      services: {
        Row: {
          category: string | null;
          created_at: string | null;
          display_order: number | null;
          icon: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          slug: string;
          updated_at: string | null;
        };
        Insert: {
          category?: string | null;
          created_at?: string | null;
          display_order?: number | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          slug: string;
          updated_at?: string | null;
        };
        Update: {
          category?: string | null;
          created_at?: string | null;
          display_order?: number | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          slug?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      states: {
        Row: {
          code: string | null;
          country_id: string;
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          code?: string | null;
          country_id: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          code?: string | null;
          country_id?: string;
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "states_country_id_fkey";
            columns: ["country_id"];
            isOneToOne: false;
            referencedRelation: "countries";
            referencedColumns: ["id"];
          },
        ];
      };
      users: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          city_id: string | null;
          contribution_score: number | null;
          country_id: string | null;
          created_at: string | null;
          display_name: string | null;
          email: string | null;
          id: string;
          is_verified: boolean | null;
          last_seen_at: string | null;
          reputation: number | null;
          role: string;
          state_id: string | null;
          updated_at: string | null;
          username: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          city_id?: string | null;
          contribution_score?: number | null;
          country_id?: string | null;
          created_at?: string | null;
          display_name?: string | null;
          email?: string | null;
          id: string;
          is_verified?: boolean | null;
          last_seen_at?: string | null;
          reputation?: number | null;
          role?: string;
          state_id?: string | null;
          updated_at?: string | null;
          username?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          city_id?: string | null;
          contribution_score?: number | null;
          country_id?: string | null;
          created_at?: string | null;
          display_name?: string | null;
          email?: string | null;
          id?: string;
          is_verified?: boolean | null;
          last_seen_at?: string | null;
          reputation?: number | null;
          role?: string;
          state_id?: string | null;
          updated_at?: string | null;
          username?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "users_city_id_fkey";
            columns: ["city_id"];
            isOneToOne: false;
            referencedRelation: "cities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "users_country_id_fkey";
            columns: ["country_id"];
            isOneToOne: false;
            referencedRelation: "countries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "users_state_id_fkey";
            columns: ["state_id"];
            isOneToOne: false;
            referencedRelation: "states";
            referencedColumns: ["id"];
          },
        ];
      };
      verification_logs: {
        Row: {
          action: string;
          admin_id: string | null;
          created_at: string | null;
          id: string;
          notes: string | null;
          pump_id: string;
        };
        Insert: {
          action: string;
          admin_id?: string | null;
          created_at?: string | null;
          id?: string;
          notes?: string | null;
          pump_id: string;
        };
        Update: {
          action?: string;
          admin_id?: string | null;
          created_at?: string | null;
          id?: string;
          notes?: string | null;
          pump_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "verification_logs_admin_id_fkey";
            columns: ["admin_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "verification_logs_pump_id_fkey";
            columns: ["pump_id"];
            isOneToOne: false;
            referencedRelation: "pumps";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: { Args: never; Returns: boolean };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
