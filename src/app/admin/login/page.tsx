import { configured } from '@/lib/supabase/server';
import { LoginForm } from '@/components/admin/login-form';
export default function Login() {
  return <LoginForm configured={configured()} />;
}
