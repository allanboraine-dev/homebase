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
  // Optional UI-only ICE fields for demo/offline card
  blood_type?: string;
  allergies?: string;
  medical_aid?: string;
  phone?: string;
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

export interface Database {
  public: {
    Tables: {
      households: {
        Row: Household;
        Insert: Partial<Household> & Pick<Household, "name" | "invite_code">;
        Update: Partial<Household>;
      };
      household_members: {
        Row: HouseholdMember;
        Insert: Partial<HouseholdMember> &
          Pick<HouseholdMember, "household_id" | "display_name">;
        Update: Partial<HouseholdMember>;
      };
      sos_alerts: {
        Row: SosAlert;
        Insert: Partial<SosAlert> & Pick<SosAlert, "household_id" | "triggered_by">;
        Update: Partial<SosAlert>;
      };
      dinner_options: {
        Row: DinnerOption;
        Insert: Partial<DinnerOption> & Pick<DinnerOption, "household_id" | "title">;
        Update: Partial<DinnerOption>;
      };
      dinner_votes: {
        Row: DinnerVote;
        Insert: Partial<DinnerVote> &
          Pick<DinnerVote, "dinner_option_id" | "member_id" | "vote">;
        Update: Partial<DinnerVote>;
      };
      grocery_items: {
        Row: GroceryItem;
        Insert: Partial<GroceryItem> & Pick<GroceryItem, "household_id" | "item_name">;
        Update: Partial<GroceryItem>;
      };
      daily_pulses: {
        Row: DailyPulse;
        Insert: Partial<DailyPulse> &
          Pick<DailyPulse, "household_id" | "member_id" | "question" | "answer">;
        Update: Partial<DailyPulse>;
      };
      game_rooms: {
        Row: GameRoom;
        Insert: Partial<GameRoom> &
          Pick<GameRoom, "household_id" | "room_pin" | "game_type">;
        Update: Partial<GameRoom>;
      };
    };
  };
}
