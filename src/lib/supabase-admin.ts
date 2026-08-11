import { createClient } from "@supabase/supabase-js";

const s = (v: string) => { let x = v; while (x.length > 0 && x.charCodeAt(0) === 0xFEFF) x = x.slice(1); return x.trim(); };

const supabaseUrl = s(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
const supabaseServiceKey = s(process.env.SUPABASE_SERVICE_ROLE_KEY ?? "");

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
