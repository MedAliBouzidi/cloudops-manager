import { AlertRule } from "@/alert-rule/entities/alert-rule.entity.js";
import { TimeStamp } from "@/common/generics/timestamp.js";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('alerts')
export class Alert extends TimeStamp {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    message: string

    @Column()
    severity: string

    @Column()
    status: string

    @ManyToOne(() => AlertRule, (rule) => rule.id, { onDelete: 'CASCADE' })
    alertRule: AlertRule
}
