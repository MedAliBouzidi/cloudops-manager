import { Server } from "@/server/entities/server.entity.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('alert-rules')
export class AlertRule {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    metricType: string

    @Column()
    threshold: number

    @Column()
    severity: string

    @ManyToOne(() => Server, (server) => server.id, { onDelete: 'CASCADE' })
    server: Server
}
