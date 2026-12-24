import { AlertRule } from "@/alert-rule/entities/alert-rule.entity.js";
import { TimeStamp } from "@/common/generics/timestamp.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { AlertSeverity } from "../../common/enums/severity.enum.js";
import { AlertStatus } from "../../common/enums/status.enum.js";

@Entity('alerts')
export class Alert extends TimeStamp {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    message: string

    @Column({
        type: 'enum',
        enum: AlertSeverity,
        default: AlertSeverity.MEDIUM
    })
    severity: AlertSeverity

    @Column({
        type: 'enum',
        enum: AlertStatus,
        default: AlertStatus.PENDING
    })
    status: AlertStatus

    @ManyToOne(() => AlertRule, (rule) => rule.id, { onDelete: 'CASCADE' })
    alertRule: AlertRule
}
