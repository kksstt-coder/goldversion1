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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      admin_access_emails: {
        Row: {
          created_at: string
          email: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id: string
          id?: never
          updated_at?: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string
          id?: never
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      deposit_banks: {
        Row: {
          accountName: string
          accountNumber: string
          active: boolean
          bankName: string
          country: string
          created_at: string
          currency: string
          exchange_rate: number | null
          id: number
          logo: string
          max: number
          min: number
          rounding: number
          sort_order: number
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accountName: string
          accountNumber: string
          active?: boolean
          bankName: string
          country?: string
          created_at?: string
          currency: string
          exchange_rate?: number | null
          id?: never
          logo?: string
          max: number
          min: number
          rounding?: number
          sort_order?: number
          tagline?: string
          updated_at?: string
        }
        Update: {
          accountName?: string
          accountNumber?: string
          active?: boolean
          bankName?: string
          country?: string
          created_at?: string
          currency?: string
          exchange_rate?: number | null
          id?: never
          logo?: string
          max?: number
          min?: number
          rounding?: number
          sort_order?: number
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      deposit_orders: {
        Row: {
          accountHolder: string
          amount: number
          bankName: string
          coin: string
          country: string
          created_at: string
          exchange_rate: number | null
          fromAddress: string
          handled_by: string | null
          handledAt: string | null
          id: number
          local_amount: number | null
          local_currency: string
          method: string
          network: string
          note: string
          orderId: string
          profile_id: number
          proof_path: string | null
          status: string
          submittedAt: string
          toAddress: string
          txid: string
          updated_at: string
          usd_amount: number
        }
        ComputedFields: never
        Insert: {
          accountHolder?: string
          amount: number
          bankName?: string
          coin?: string
          country?: string
          created_at?: string
          exchange_rate?: number | null
          fromAddress?: string
          handled_by?: string | null
          handledAt?: string | null
          id?: never
          local_amount?: number | null
          local_currency?: string
          method: string
          network?: string
          note?: string
          orderId: string
          profile_id: number
          proof_path?: string | null
          status?: string
          submittedAt?: string
          toAddress?: string
          txid?: string
          updated_at?: string
          usd_amount: number
        }
        Update: {
          accountHolder?: string
          amount?: number
          bankName?: string
          coin?: string
          country?: string
          created_at?: string
          exchange_rate?: number | null
          fromAddress?: string
          handled_by?: string | null
          handledAt?: string | null
          id?: never
          local_amount?: number | null
          local_currency?: string
          method?: string
          network?: string
          note?: string
          orderId?: string
          profile_id?: number
          proof_path?: string | null
          status?: string
          submittedAt?: string
          toAddress?: string
          txid?: string
          updated_at?: string
          usd_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "deposit_orders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "admin_user_rows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deposit_orders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deposit_wallets: {
        Row: {
          active: boolean
          address: string
          coin: string
          created_at: string
          id: number
          max: number
          min: number
          network: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address: string
          coin: string
          created_at?: string
          id?: never
          max: number
          min: number
          network: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          address?: string
          coin?: string
          created_at?: string
          id?: never
          max?: number
          min?: number
          network?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      kyc_submissions: {
        Row: {
          back_path: string | null
          created_at: string
          document_number: string
          document_type: string
          front_path: string
          full_name: string
          handled_at: string | null
          handled_by: string | null
          id: number
          note: string
          profile_id: number
          selfie_path: string
          status: string
          submitted_at: string
          updated_at: string
          wallet_signed: boolean
        }
        ComputedFields: never
        Insert: {
          back_path?: string | null
          created_at?: string
          document_number: string
          document_type: string
          front_path: string
          full_name: string
          handled_at?: string | null
          handled_by?: string | null
          id?: never
          note?: string
          profile_id: number
          selfie_path: string
          status?: string
          submitted_at?: string
          updated_at?: string
          wallet_signed?: boolean
        }
        Update: {
          back_path?: string | null
          created_at?: string
          document_number?: string
          document_type?: string
          front_path?: string
          full_name?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: never
          note?: string
          profile_id?: number
          selfie_path?: string
          status?: string
          submitted_at?: string
          updated_at?: string
          wallet_signed?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "kyc_submissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "admin_user_rows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_submissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_id: string
          account_status: string
          admin_note: string
          auth_user_id: string | null
          created_at: string
          id: number
          last_login_at: string | null
          registered_at: string | null
          updated_at: string
          username: string | null
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          account_status?: string
          admin_note?: string
          auth_user_id?: string | null
          created_at?: string
          id?: never
          last_login_at?: string | null
          registered_at?: string | null
          updated_at?: string
          username?: string | null
          wallet_address?: string
        }
        Update: {
          account_id?: string
          account_status?: string
          admin_note?: string
          auth_user_id?: string | null
          created_at?: string
          id?: never
          last_login_at?: string | null
          registered_at?: string | null
          updated_at?: string
          username?: string | null
          wallet_address?: string
        }
        Relationships: []
      }
      trade_orders: {
        Row: {
          amount_usd: number
          created_at: string
          duration_seconds: number | null
          id: number
          market: string
          order_id: string
          profile_id: number
          profit_usd: number
          settled_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_usd?: number
          created_at?: string
          duration_seconds?: number | null
          id?: never
          market?: string
          order_id: string
          profile_id: number
          profit_usd?: number
          settled_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_usd?: number
          created_at?: string
          duration_seconds?: number | null
          id?: never
          market?: string
          order_id?: string
          profile_id?: number
          profit_usd?: number
          settled_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_orders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "admin_user_rows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trade_orders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_settings: {
        Row: {
          created_at: string
          mode: string
          profile_id: number
          updated_at: string
          win_rate: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          mode?: string
          profile_id: number
          updated_at?: string
          win_rate?: number
        }
        Update: {
          created_at?: string
          mode?: string
          profile_id?: number
          updated_at?: string
          win_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "trade_settings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "admin_user_rows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trade_settings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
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
      wallet_accounts: {
        Row: {
          account_id: string
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          wallet_address: string
        }
        Update: {
          account_id?: string
          wallet_address?: string
        }
        Relationships: []
      }
      wallet_ledger: {
        Row: {
          amount_usd: number
          created_at: string
          entry_type: string
          id: number
          profile_id: number
          reference: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_usd: number
          created_at?: string
          entry_type: string
          id?: never
          profile_id: number
          reference: string
          updated_at?: string
        }
        Update: {
          amount_usd?: number
          created_at?: string
          entry_type?: string
          id?: never
          profile_id?: number
          reference?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_ledger_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "admin_user_rows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_ledger_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      withdrawal_banks: {
        Row: {
          active: boolean
          country: string
          created_at: string
          currency: string
          exchange_rate: number | null
          id: number
          name: string
          rounding: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          country?: string
          created_at?: string
          currency?: string
          exchange_rate?: number | null
          id?: never
          name: string
          rounding?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          country?: string
          created_at?: string
          currency?: string
          exchange_rate?: number | null
          id?: never
          name?: string
          rounding?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      withdrawal_networks: {
        Row: {
          active: boolean
          created_at: string
          fee: number
          feeType: string
          id: number
          max: number
          min: number
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          fee: number
          feeType: string
          id?: never
          max: number
          min: number
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          fee?: number
          feeType?: string
          id?: never
          max?: number
          min?: number
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      withdrawal_orders: {
        Row: {
          accountHolder: string
          accountNumber: string
          amount: number
          bankBranch: string
          bankName: string
          bankReference: string
          coin: string
          completedAt: string | null
          confirmations: number
          confirmationsNeeded: number
          country: string
          created_at: string
          currency: string
          exchange_rate: number | null
          fee: number
          handled_by: string | null
          id: number
          local_amount: number | null
          local_currency: string
          method: string
          network: string
          note: string
          orderId: string
          profile_id: number
          requestedAt: string
          status: string
          transferStatus: string
          txid: string
          updated_at: string
          verificationRequested: boolean
          walletAddress: string
        }
        ComputedFields: never
        Insert: {
          accountHolder?: string
          accountNumber?: string
          amount: number
          bankBranch?: string
          bankName?: string
          bankReference?: string
          coin?: string
          completedAt?: string | null
          confirmations?: number
          confirmationsNeeded?: number
          country?: string
          created_at?: string
          currency?: string
          exchange_rate?: number | null
          fee?: number
          handled_by?: string | null
          id?: never
          local_amount?: number | null
          local_currency?: string
          method: string
          network?: string
          note?: string
          orderId: string
          profile_id: number
          requestedAt?: string
          status?: string
          transferStatus?: string
          txid?: string
          updated_at?: string
          verificationRequested?: boolean
          walletAddress?: string
        }
        Update: {
          accountHolder?: string
          accountNumber?: string
          amount?: number
          bankBranch?: string
          bankName?: string
          bankReference?: string
          coin?: string
          completedAt?: string | null
          confirmations?: number
          confirmationsNeeded?: number
          country?: string
          created_at?: string
          currency?: string
          exchange_rate?: number | null
          fee?: number
          handled_by?: string | null
          id?: never
          local_amount?: number | null
          local_currency?: string
          method?: string
          network?: string
          note?: string
          orderId?: string
          profile_id?: number
          requestedAt?: string
          status?: string
          transferStatus?: string
          txid?: string
          updated_at?: string
          verificationRequested?: boolean
          walletAddress?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_orders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "admin_user_rows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawal_orders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      admin_deposit_rows: {
        Row: {
          id: number | null
          row_data: Json | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_user_rows: {
        Row: {
          id: number | null
          row_data: Json | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_withdrawal_rows: {
        Row: {
          id: number | null
          row_data: Json | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_kyc_action: {
        Args: { p_action: string; p_id: number; p_note?: string }
        Returns: undefined
      }
      admin_list: {
        Args: {
          p_filters?: Json
          p_kind: string
          p_page?: number
          p_size?: number
        }
        Returns: Json
      }
      admin_move_setting: {
        Args: { p_direction: number; p_id: number; p_table: string }
        Returns: undefined
      }
      admin_order_action: {
        Args: { p_action: string; p_id: number; p_kind: string }
        Returns: undefined
      }
      admin_row_matches: {
        Args: { f: Json; kind: string; r: Json }
        Returns: boolean
      }
      admin_save_note: {
        Args: { p_id: number; p_kind: string; p_note: string }
        Returns: undefined
      }
      connect_wallet_account: {
        Args: { p_wallet_address: string }
        Returns: Json
      }
      generate_account_id: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_wallet_summary: { Args: Record<PropertyKey, never>; Returns: Json }
      owns_profile: { Args: { p_id: number }; Returns: boolean }
      pending_trade_orders: {
        Args: { p_wallet_address: string }
        Returns: Json
      }
      settle_trade_order: { Args: { p_order_id: string }; Returns: Json }
      start_trade_order: {
        Args: {
          p_amount: number
          p_duration_seconds: number
          p_market: string
          p_profit_usd: number
          p_wallet_address: string
        }
        Returns: Json
      }
      submit_withdrawal_order: {
        Args: {
          p_account_holder?: string
          p_account_number?: string
          p_amount: number
          p_bank_name?: string
          p_daily_count?: number
          p_daily_limit?: number
          p_fee: number
          p_method: string
          p_network?: string
          p_order_id: string
          p_signed?: boolean
          p_to_address?: string
          p_wallet_address: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
