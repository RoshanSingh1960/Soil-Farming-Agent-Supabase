
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

export const SUPABASE_URL = 'https://yiytoyfganedivmigmnz.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpeXRveWZnYW5lZGl2bWlnbW56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1NzkyMDUsImV4cCI6MjA3MTE1NTIwNX0.gaVEaANoR9NJQPlj_yF7texwluSePdNK61A9XOcMIqY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export const adminEmails = ['admin@portal.local'];

export async function getSessionUser() {
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}

export async function signOut() {
  await supabase.auth.signOut();
  location.href = 'index.html';
}
