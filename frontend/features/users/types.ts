import type { UserRole } from '@/generics/enums';

export type User = {
    id: number;
    fullName: string;
    email: string;
    role: UserRole;
    teams: { id: number; name: string }[];
};