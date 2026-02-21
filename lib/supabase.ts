import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY ?? "";

export function getSupabaseClient() {
    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error(
            "SUPABASE_URL and SUPABASE_ANON_KEY must be set in .env.local"
        );
    }
    return createClient(supabaseUrl, supabaseAnonKey);
}
