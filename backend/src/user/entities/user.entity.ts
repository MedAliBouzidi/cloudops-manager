import { Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn } from "typeorm";
import { UserRole } from "@/common/enums/user-role.enum.js";
import { TimeStamp } from "@/common/generics/timestamp.js";
import { Team } from "@/team/entities/team.entity.js";

@Entity('users')
export class User extends TimeStamp {
    @PrimaryGeneratedColumn()
    id: number

    @Column({ unique: true, nullable: false })
    email: string

    @Column({ nullable: false, select: false })
    password: string

    @Column()
    fullName: string

    @Column({ type: "enum", enum: UserRole, default: UserRole.VIEWER })
    role: UserRole

    @ManyToMany(() => Team, (team) => team.users)
    @JoinTable({
        name: 'user_teams',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'team_id' },
    })
    teams: Team[]
}
