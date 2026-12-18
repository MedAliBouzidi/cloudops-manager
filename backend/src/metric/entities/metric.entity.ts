import { Server } from "@/server/entities/server.entity.js";
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Index(['serverId', 'timestamp'])
@Entity('metrics')
export class Metric {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    cpuUsage: number

    @Column()
    ramUsage: number

    @Column()
    isUp: boolean

    @Column()
    timestamp: Date

    @ManyToOne(() => Server, (server) => server.id, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'server_id' })
    server: Server

    @Column()
    serverId: number
}
