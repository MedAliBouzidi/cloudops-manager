import { TimeStamp } from "@/common/generics/timestamp.js";
import { Team } from "@/team/entities/team.entity.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('projects')
export class Project extends TimeStamp {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string

    @Column()
    description: string

    @ManyToOne(() => Team, (team) => team.id)
    team: Team
}