import { TimeStamp } from "@/common/generics/timestamp.js";
import { Project } from "@/project/entities/project.entity.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { ServerStatus } from "../../common/enums/server-status.enum.js";

@Entity('servers')
export class Server extends TimeStamp {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string

    @Column()
    provider: string

    @Column()
    region: string

    @Column()
    cpu: number

    @Column()
    ram: number

    @Column()
    storage: number

    @Column()
    ip: string

    @Column({
        type: 'enum',
        enum: ServerStatus,
        default: ServerStatus.UP
    })
    status: ServerStatus

    @ManyToOne(() => Project, (project) => project.id, {
        nullable: true,
        onDelete: 'SET NULL',
    })
    project: Project
}
