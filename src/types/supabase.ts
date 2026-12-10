export type MemberRole = "parent" | "kid" | "caregiver";
export type AgeBracket = "kid" | "teen" | "adult";
export type SosStatus = "active" | "resolved";
export type DinnerVoteValue = "yes" | "no";
export type GameType =
  | "30_seconds"
  | "family_trivia"
  | "buzzer_blitz"
  | "forehead_charades";
export type GameMode = "couch_sync" | "pass_and_play";
export type GameStatus = "lobby" | "playing" | "finished";

export interface Household {
  id: string;
  name: string;
  invite_code: string;
  table_lock_streak: number;
  created_at: string;
}

export interface HouseholdMember {
  id: string;
  household_id: string;
  user_id: string | null;
  display_name: string;
  role: MemberRole;
  age_bracket: AgeBracket;
  current_status: string;
  battery_level: number;
  last_location_label: string | null;
  last_lat: number | null;
  last_lng: number | null;
  medical_notes: string | null;
  updated_at: string;
  phone?: string | null;
  email?: string | null;
  allergies?: string | null;
  blood_type?: string | null;
  medical_aid?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  home_address?: string | null;
}

export interface HouseholdMemberProfile {
  age_bracket: AgeBracket;
  phone: string | null;
  email: string | null;
  allergies: string | null;
  medical_notes: string | null;
  blood_type: string | null;
  medical_aid: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  home_address: string | null;
}

export interface SosAlert {
  id: string;
  household_id: string;
  triggered_by: string;
  lat: number | null;
  lng: number | null;
  battery_level: number;
  status: SosStatus;
  created_at: string;
}

export interface DinnerOption {
  id: string;
  household_id: string;
  title: string;
  prep_time_mins: number;
  tags: string[];
  ingredients: string[];
  vote_date: string;
}

export interface DinnerVote {
  id: string;
  dinner_option_id: string;
  member_id: string;
  vote: DinnerVoteValue;
}

export interface GroceryItem {
  id: string;
  household_id: string;
  item_name: string;
  is_checked: boolean;
}

export interface DailyPulse {
  id: string;
  household_id: string;
  member_id: string;
  question: string;
  answer: string;
  pulse_date: string;
}

export interface GameRoom {
  id: string;
  household_id: string;
  room_pin: string;
  game_type: GameType;
  mode: GameMode;
  status: GameStatus;
  scores: Record<string, number>;
}

type DatabaseRecord<T> = T & Record<string, unknown>;

export interface Database {
  public: {
    Views: Record<string, never>;
    Functions: {
      create_household_for_member: {
        Args: {
          p_family_name: string;
          p_display_name: string;
          p_role: MemberRole;
          p_primary_profile: HouseholdMemberProfile;
          p_second_member: {
            display_name: string;
            profile: HouseholdMemberProfile;
          } | null;
        };
        Returns: {
          household: Household;
          members: HouseholdMember[];
          activeMemberId: string;
        };
      };
      join_household_by_invite_code: {
        Args: {
          p_invite_code: string;
          p_display_name: string;
          p_role: MemberRole;
          p_profile: HouseholdMemberProfile;
        };
        Returns: {
          household: Household;
          members: HouseholdMember[];
          activeMemberId: string;
        };
      };
    };
    Tables: {
      households: {
        Row: DatabaseRecord<Household>;
        Insert: DatabaseRecord<
          Partial<Household> & Pick<Household, "name" | "invite_code">
        >;
        Update: DatabaseRecord<Partial<Household>>;
        Relationships: [];
      };
      household_members: {
        Row: DatabaseRecord<HouseholdMember>;
        Insert: DatabaseRecord<
          Partial<HouseholdMember> &
            Pick<HouseholdMember, "household_id" | "display_name">
        >;
        Update: DatabaseRecord<Partial<HouseholdMember>>;
        Relationships: [];
      };
      sos_alerts: {
        Row: DatabaseRecord<SosAlert>;
        Insert: DatabaseRecord<
          Partial<SosAlert> & Pick<SosAlert, "household_id" | "triggered_by">
        >;
        Update: DatabaseRecord<Partial<SosAlert>>;
        Relationships: [];
      };
      dinner_options: {
        Row: DatabaseRecord<DinnerOption>;
        Insert: DatabaseRecord<
          Partial<DinnerOption> & Pick<DinnerOption, "household_id" | "title">
        >;
        Update: DatabaseRecord<Partial<DinnerOption>>;
        Relationships: [];
      };
      dinner_votes: {
        Row: DatabaseRecord<DinnerVote>;
        Insert: DatabaseRecord<
          Partial<DinnerVote> &
            Pick<DinnerVote, "dinner_option_id" | "member_id" | "vote">
        >;
        Update: DatabaseRecord<Partial<DinnerVote>>;
        Relationships: [];
      };
      grocery_items: {
        Row: DatabaseRecord<GroceryItem>;
        Insert: DatabaseRecord<
          Partial<GroceryItem> & Pick<GroceryItem, "household_id" | "item_name">
        >;
        Update: DatabaseRecord<Partial<GroceryItem>>;
        Relationships: [];
      };
      daily_pulses: {
        Row: DatabaseRecord<DailyPulse>;
        Insert: DatabaseRecord<
          Partial<DailyPulse> &
            Pick<DailyPulse, "household_id" | "member_id" | "question" | "answer">
        >;
        Update: DatabaseRecord<Partial<DailyPulse>>;
        Relationships: [];
      };
      game_rooms: {
        Row: DatabaseRecord<GameRoom>;
        Insert: DatabaseRecord<
          Partial<GameRoom> & Pick<GameRoom, "household_id" | "room_pin" | "game_type">
        >;
        Update: DatabaseRecord<Partial<GameRoom>>;
        Relationships: [];
      };
    };
  };
}
