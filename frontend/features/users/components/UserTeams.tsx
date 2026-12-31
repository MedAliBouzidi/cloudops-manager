import { ActionForm } from '@/components/ui/ActionForm';
import { Button } from '@/components/ui/Button';
import { assignTeam, removeFromTeam } from '../actions';
import type { User } from '../types';

type Props = { userId: number; teams: User['teams']; allTeams: User['teams'] };

export function UserTeams({ userId, teams, allTeams }: Props) {
    const available = allTeams.filter((team) => !teams.some((t) => t.id === team.id));

    return (
        <div className="flex max-w-md flex-col gap-3">
            {teams.length === 0 && <p className="text-sm text-muted">Not in any team.</p>}
            {teams.map((team) => (
                <div key={team.id} className="flex items-center justify-between border-t border-line py-2 text-sm">
                    <span>{team.name}</span>
                    <ActionForm
                        action={removeFromTeam.bind(null, userId, team.id)}
                        confirmMessage={`Remove this user from ${team.name}?`}>
                        <button className="cursor-pointer text-[13px] text-bad">Remove from team</button>
                    </ActionForm>
                </div>
            ))}
            {available.length > 0 && (
                <ActionForm action={assignTeam.bind(null, userId)}>
                    <select
                        name="teamId"
                        aria-label="Team"
                        className="rounded-md border border-line bg-surface px-3 py-2 text-[13px]">
                        {available.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
                    </select>
                    <Button>Assign to team</Button>
                </ActionForm>
            )}
        </div>
    );
}