import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink px-4 text-surface">
      <h1 className="text-[28px] font-semibold">CloudOps Manager</h1>
      <LoginForm />
    </main>
  );
}