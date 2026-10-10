import { redirect } from 'next/navigation';
import { hasSession } from '@/lib/auth';
import { LoginForm } from './login-form';

export default async function Login() {
  if (await hasSession()) redirect('/studio');
  return <LoginForm />;
}
