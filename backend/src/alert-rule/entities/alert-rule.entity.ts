import { Server } from "@/server/entities/server.entity.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MetricType } from "../../common/enums/metric-type.enum.js";

@Entity('alert-rules')
export class AlertRule {
    @PrimaryGeneratedColumn()
    id: number

    @Column({
        type: 'enum',
        enum: MetricType
    })
    metricType: MetricType

    @Column()
    threshold: number

    @Column()
    severity: string

    @ManyToOne(() => Server, (server) => server.id, { onDelete: 'CASCADE' })
    server: Server
}
