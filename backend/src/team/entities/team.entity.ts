import { TimeStamp } from "@/common/generics/timestamp.js";
import { User } from "@/user/entities/user.entity.js";
import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity('teams')
export class Team extends TimeStamp {
    @PrimaryGeneratedColumn()
    id: number

    @Column({ unique: true, nullable: false })
    name: string

    @ManyToMany(() => User, (user) => user.teams)
    users: User[]
}
