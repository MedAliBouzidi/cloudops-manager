import { Environment } from "@/environment/entities/environment.entity.js";
import { TimeStamp } from "@/common/generics/timestamp.js";
import { Server } from "@/server/entities/server.entity.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { ApplicationStatus } from "../../common/enums/application-status.enum.js";

@Entity('applications')
export class Application extends TimeStamp {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string

    @Column()
    version: string

    @Column({
        type: 'enum',
        enum: ApplicationStatus,
        default: ApplicationStatus.DEPLOYING,
    })
    status: ApplicationStatus

    @ManyToOne(() => Server, (server) => server.id, { onDelete: 'CASCADE' })
    server: Server;

    @ManyToOne(() => Environment, (env) => env.id, {
        nullable: true,
        onDelete: 'SET NULL',
    })
    environment: Environment;
}
