import { Project } from "@/project/entities/project.entity.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { EnvironmentType } from "../../common/enums/environment-type.enum.js";

@Entity('environments')
export class Environment {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string

    @Column({ type: 'enum', enum: EnvironmentType })
    type: EnvironmentType

    @ManyToOne(() => Project, (project) => project.id, { onDelete: 'CASCADE' })
    project: Project
}
