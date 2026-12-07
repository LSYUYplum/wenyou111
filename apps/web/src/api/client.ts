import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://izrnujxktewxcjobfqe.supabase.in';
const supabaseKey = 'sb_publishable_KEEf-fVcWT9ikxLAu_5-6A_5KK85vWR';

export const supabase = createClient(supabaseUrl, supabaseKey);