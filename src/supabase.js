import { createClient } from "@supabase/supabase-js";
const supabaseUrl ='https://wcybafgkafunhbeouyvm.supabase.co';
const supabaseAnonkey = 'sb_publishable_oyr-4i-GuvEqilyMfymMOw_6nJVHNgE';

export const supabase = createClient(supabaseUrl, supabaseAnonkey);



