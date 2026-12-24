import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, IsNull, Not } from 'typeorm';
import { Alert } from '@/alert/entities/alert.entity.js';
import { Application } from '@/application/entities/application.entity.js';
import { Project } from '@/project/entities/project.entity.js';
import { Server } from '@/server/entities/server.entity.js';
import { Team } from '@/team/entities/team.entity.js';
import { User } from '@/user/entities/user.entity.js';

@Injectable()
export class SoftDeleteCleanupJob {
    private readonly logger = new Logger(SoftDeleteCleanupJob.name);

    @InjectDataSource() private dataSource: DataSource;

    // 03:00 on the 1st of January, April, July and October
    @Cron('0 3 1 */3 *', {
        name: 'soft-delete-cleanup',
        timeZone: 'Africa/Tunis',
        waitForCompletion: true,
    })
    async purge() {
        try {
            // all or nothing: a failure rolls every delete back
            const summary = await this.dataSource.transaction(async (manager) => {
                const counts: string[] = [];

                // children first, parents last
                for (const entity of [Alert, Application, Server, Project, User]) {
                    const { affected } = await manager.delete(entity, { deletedAt: Not(IsNull()) });
                    counts.push(`${entity.name}: ${affected ?? 0}`);
                }

                // a team that still owns projects is kept, its foreign key would block the delete
                const { affected } = await manager
                    .createQueryBuilder()
                    .delete()
                    .from(Team)
                    .where('deletedAt IS NOT NULL')
                    .andWhere('id NOT IN (SELECT teamId FROM projects WHERE teamId IS NOT NULL)')
                    .execute();
                counts.push(`Team: ${affected ?? 0}`);

                return counts.join(', ');
            });

            this.logger.log(`Purged soft-deleted rows (${summary})`);
        } catch (error) {
            this.logger.error('Soft-delete cleanup failed', (error as Error).stack);
        }
    }
}