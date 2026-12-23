import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config/database.config.js';
import { TeamModule } from './team/team.module.js';
import { UserModule } from './user/user.module.js';
import { ProjectModule } from './project/project.module.js';
import { EnvironmentModule } from './environment/environment.module.js';
import { ServerModule } from './server/server.module.js';
import { ApplicationModule } from './application/application.module.js';
import { MetricModule } from './metric/metric.module.js';
import { AlertRuleModule } from './alert-rule/alert-rule.module.js';
import { AlertModule } from './alert/alert.module.js';
import { AuthModule } from './auth/auth.module.js';
import { TokenMiddleware } from './common/middlewares/token.middleware.js';
import { ScheduleModule } from '@nestjs/schedule';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { JobsModule } from './jobs/jobs.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        getDatabaseConfig(configService),
    }),
    ScheduleModule.forRoot(),
    TeamModule,
    UserModule,
    ProjectModule,
    EnvironmentModule,
    ServerModule,
    ApplicationModule,
    MetricModule,
    AlertRuleModule,
    AlertModule,
    AuthModule,
    DashboardModule,
    JobsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TokenMiddleware)
      .exclude('auth/{*path}')
      .forRoutes('{*path}');
  }
}
