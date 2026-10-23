import { createAdminClient } from '@/lib/supabase/admin';

export async function verifyAdminAuth(request: Request): Promise<{ authorized: boolean; error?: string }> {
  // If SUPABASE_SERVICE_ROLE_KEY is set, enforce privileged admin auth verification
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return { authorized: false, error: 'Unauthorized: Missing authorization token' };
    }
    const token = authHeader.replace('Bearer ', '');
    const supabase = createAdminClient();
    if (supabase) {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        return { authorized: false, error: 'Unauthorized: Invalid or expired token' };
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role !== 'admin' && profile?.role !== 'store_manager') {
        return { authorized: false, error: 'Forbidden: Admin access required' };
      }
    }
  }

  // Demo mode allowed when SUPABASE_SERVICE_ROLE_KEY is not set
  return { authorized: true };
}
