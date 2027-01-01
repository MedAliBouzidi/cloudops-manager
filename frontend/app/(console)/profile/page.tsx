import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { changePassword, updateInfo } from '@/features/profile/actions';
import { ProfileForm } from '@/features/profile/components/ProfileForm';
import type { User } from '@/features/users/types';
import { UserRole } from '@/generics/enums';
import { api } from '@/lib/api-client';

const card = 'rounded-lg border border-line bg-surface p-5';
const title = 'mb-3 text-[15px] font-semibold';

export default async function ProfilePage() {
  const user = await api<User>('/user/profile');

  return (
    <>
      <h1 className="text-[26px] font-semibold">Profile</h1>

      <section className={card}>
        <h2 className={title}>Access</h2>
        <p className="mb-2 text-sm">Teams: {user.teams.map((team) => team.name).join(', ') || 'none'}</p>
        <Badge tone={user.role === UserRole.ADMIN ? 'ok' : 'warn'}>{user.role}</Badge>
        <p className="mt-2 text-[13px] text-muted">Only an administrator can change your role or teams.</p>
      </section>

      <section className={card}>
        <h2 className={title}>Personal information</h2>
        <ProfileForm action={updateInfo} success="Saved.">
          <Input label="Full name" name="fullName" defaultValue={user.fullName} required />
          <Input label="Email" name="email" type="email" defaultValue={user.email} required />
          <Button className="self-start">Save changes</Button>
        </ProfileForm>
      </section>

      <section className={card}>
        <h2 className={title}>Change password</h2>
        <ProfileForm action={changePassword} success="Password updated.">
          <Input
            label="Current password"
            name="password"
            type="password"
            minLength={6}
            autoComplete="current-password"
            required />
          <Input
            label="New password"
            name="newPassword"
            type="password"
            minLength={6}
            autoComplete="new-password"
            required />
          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            minLength={6}
            autoComplete="new-password"
            required />
          <Button className="self-start">Update password</Button>
        </ProfileForm>
      </section>
    </>
  );
}