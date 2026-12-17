### 1. NestJS Backend Directory Structure (`backend/`)

```text
backend/
├── src/
│   ├── common/
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts      # Extracts req.user from JWT payload
│   │   │   └── roles.decorator.ts             # @Roles(Role.ADMIN, Role.DEVOPS)
│   │   ├── enums/
│   │   │   ├── role.enum.ts                   # ADMIN | DEVOPS | VIEWER
│   │   │   ├── server-status.enum.ts          # ONLINE | OFFLINE | MAINTENANCE
│   │   │   ├── app-status.enum.ts             # RUNNING | STOPPED | DEPLOYING | ERROR
│   │   │   ├── environment-type.enum.ts       # DEV | STAGING | PROD
│   │   │   ├── alert-severity.enum.ts         # LOW | MEDIUM | HIGH | CRITICAL
│   │   │   └── alert-status.enum.ts           # OPEN | ACKNOWLEDGED | RESOLVED
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts       # Consistent JSON error envelope
│   │   └── guards/
│   │       ├── jwt-auth.guard.ts              # Global/route Passport JWT guard
│   │       └── roles.guard.ts                 # Checks @Roles() against req.user.role
│   ├── config/
│   │   ├── database.config.ts                 # TypeORM + mysql2 configuration
│   │   └── jwt.config.ts                      # JWT secret & expiration config
│   ├── database/
│   │   └── seeds/
│   │       └── seed.ts                        # Initial Admin user + sample demo data
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── dto/                           # login.dto.ts, register.dto.ts
│   │   │   ├── strategies/                    # jwt.strategy.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.module.ts
│   │   ├── users/
│   │   │   ├── dto/                           # create-user.dto.ts, update-user.dto.ts, update-role.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts             # id, email, password, fullName, role, teams[]
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   └── users.module.ts
│   │   ├── teams/
│   │   │   ├── dto/                           # create-team.dto.ts, manage-members.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── team.entity.ts             # id, name, @ManyToMany users, @OneToMany projects
│   │   │   ├── teams.controller.ts
│   │   │   ├── teams.service.ts
│   │   │   └── teams.module.ts
│   │   ├── projects/
│   │   │   ├── dto/                           # create-project.dto.ts, create-environment.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── project.entity.ts          # id, name, description, createdAt, team, environments[], servers[]
│   │   │   │   └── environment.entity.ts      # id, name, type, project, applications[]
│   │   │   ├── projects.controller.ts
│   │   │   ├── projects.service.ts
│   │   │   └── projects.module.ts
│   │   ├── servers/
│   │   │   ├── dto/                           # create-server.dto.ts, update-server.dto.ts, filter-server.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── server.entity.ts           # id, name, provider, region, cpu, ram, storage, ip, status, project
│   │   │   ├── servers.controller.ts
│   │   │   ├── servers.service.ts
│   │   │   └── servers.module.ts
│   │   ├── applications/
│   │   │   ├── dto/                           # create-application.dto.ts, update-application.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── application.entity.ts      # id, name, version, status, server, environment
│   │   │   ├── applications.controller.ts
│   │   │   ├── applications.service.ts
│   │   │   └── applications.module.ts
│   │   ├── monitoring/
│   │   │   ├── dto/                           # query-metrics.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── metric.entity.ts           # id, cpuUsage, ramUsage, isUp, timestamp, server
│   │   │   ├── monitoring.scheduler.ts        # @Cron/@Interval simulator generating metrics every 15-30s
│   │   │   ├── monitoring.controller.ts
│   │   │   ├── monitoring.service.ts
│   │   │   └── monitoring.module.ts
│   │   ├── alerts/
│   │   │   ├── dto/                           # create-alert-rule.dto.ts, update-alert-rule.dto.ts, filter-alert.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── alert-rule.entity.ts       # id, metricType, threshold, severity, server
│   │   │   │   └── alert.entity.ts            # id, message, severity, status, createdAt, resolvedAt, alertRule, server
│   │   │   ├── alerts.controller.ts
│   │   │   ├── alerts.service.ts              # Includes evaluateMetrics() with active-alert deduplication
│   │   │   └── alerts.module.ts
│   │   └── dashboard/
│   │       ├── dashboard.controller.ts
│   │       ├── dashboard.service.ts           # Aggregates KPIs, active alert counts, fleet health
│   │       └── dashboard.module.ts
│   ├── app.module.ts                          # ConfigModule, TypeOrmModule, ScheduleModule, Feature Modules
│   └── main.ts                                # Global ValidationPipe (whitelist: true), CORS, /api prefix
├── Dockerfile
├── .env.example
└── package.json

```

---

### 2. Core Entity Relations & MySQL Indexing Notes

- **`User` ↔ `Team` (`@ManyToMany`):** Own the join table (`team_members`) on `Team` with `@JoinTable({ name: 'team_members' })`. Always strip `password` via `@Column({ select: false })`.
- **`Server` ↔ `Environment` via `Application`:** `Server` has `@ManyToOne(() => Project)`, while `Application` has both `@ManyToOne(() => Server)` and `@ManyToOne(() => Environment)`. Validate in `ApplicationsService.create()` that `environment.projectId === server.projectId` so an application cannot link a server from Project A to an environment from Project B.
- **`Metric` Time-Series Index:** Add a composite index `@Index(['server', 'timestamp'])` on `Metric` so dashboard and chart queries (`WHERE serverId = ? ORDER BY timestamp DESC LIMIT 50`) stay fast in MySQL, and prune metrics older than 7 days inside the scheduler job.
- **`Alert` Deduplication Query:** Before inserting a new `Alert` for a triggered `AlertRule`, query `Alert` where `alertRuleId = rule.id` AND `status IN ('OPEN', 'ACKNOWLEDGED')`. If one exists, skip creating a duplicate row. `[Certain]`

---

### 3. Complete REST API Endpoints (`/api/v1/...`)

#### Authentication & Users (`/auth`, `/users`)

| Method   | Endpoint          | Allowed Roles               | Purpose                                                          |
| -------- | ----------------- | --------------------------- | ---------------------------------------------------------------- |
| `POST`   | `/auth/register`  | Public                      | Register account (default `VIEWER`)                              |
| `POST`   | `/auth/login`     | Public                      | Authenticate with email/password, return `{ accessToken, user }` |
| `GET`    | `/auth/me`        | `ADMIN`, `DEVOPS`, `VIEWER` | Get authenticated user profile and assigned teams                |
| `PATCH`  | `/auth/me`        | `ADMIN`, `DEVOPS`, `VIEWER` | Update own `fullName` or password                                |
| `GET`    | `/users`          | `ADMIN`                     | List all users and their roles/teams                             |
| `PATCH`  | `/users/:id/role` | `ADMIN`                     | Change a user's role (`ADMIN`, `DEVOPS`, `VIEWER`)               |
| `DELETE` | `/users/:id`      | `ADMIN`                     | Remove a user (Soft-delete)                                      |

#### Teams, Projects & Environments (`/teams`, `/projects`)

| Method   | Endpoint                            | Allowed Roles               | Purpose                                               |
| -------- | ----------------------------------- | --------------------------- | ----------------------------------------------------- |
| `GET`    | `/teams`                            | `ADMIN`, `DEVOPS`, `VIEWER` | List all teams with member counts and projects        |
| `POST`   | `/teams`                            | `ADMIN`                     | Create a new team                                     |
| `PATCH`  | `/teams/:id`                        | `ADMIN`                     | Update team name                                      |
| `POST`   | `/teams/:id/members`                | `ADMIN`                     | Assign/sync `userIds[]` to a team (many-to-many)      |
| `DELETE` | `/teams/:id`                        | `ADMIN`                     | Delete a team (Soft-delete)                           |
| `GET`    | `/projects`                         | `ADMIN`, `DEVOPS`, `VIEWER` | List projects (filterable by `?teamId=&search=`)      |
| `GET`    | `/projects/:id`                     | `ADMIN`, `DEVOPS`, `VIEWER` | Get project details with environments and servers     |
| `POST`   | `/projects`                         | `ADMIN`                     | Create project and assign to a `teamId`               |
| `PATCH`  | `/projects/:id`                     | `ADMIN`                     | Update project name, description, or `teamId`         |
| `DELETE` | `/projects/:id`                     | `ADMIN`                     | Delete project (Soft-delete)                          |
| `POST`   | `/projects/:id/environments`        | `ADMIN`                     | Add environment (`DEV`, `STAGING`, `PROD`) to project |
| `DELETE` | `/projects/:id/environments/:envId` | `ADMIN`                     | Remove environment from project                       |

#### Servers & Applications (`/servers`, `/applications`)

| Method   | Endpoint            | Allowed Roles               | Purpose                                                                                            |
| -------- | ------------------- | --------------------------- | -------------------------------------------------------------------------------------------------- |
| `GET`    | `/servers`          | `ADMIN`, `DEVOPS`, `VIEWER` | List servers (filterable by `?projectId=&status=&provider=&environmentId=`)                        |
| `GET`    | `/servers/:id`      | `ADMIN`, `DEVOPS`, `VIEWER` | Get server specs, hosted apps, active alert rules, and latest metric                               |
| `POST`   | `/servers`          | `ADMIN`, `DEVOPS`           | Register a new server (`provider`, `region`, `cpu`, `ram`, `storage`, `ip`, `status`, `projectId`) |
| `PATCH`  | `/servers/:id`      | `ADMIN`, `DEVOPS`           | Update server specs or status (`ONLINE`, `OFFLINE`, `MAINTENANCE`)                                 |
| `DELETE` | `/servers/:id`      | `ADMIN`, `DEVOPS`           | Delete server (Soft-delete)                                                                        |
| `GET`    | `/applications`     | `ADMIN`, `DEVOPS`, `VIEWER` | List applications (filterable by `?serverId=&environmentId=&projectId=&status=`)                   |
| `POST`   | `/applications`     | `ADMIN`, `DEVOPS`           | Deploy/declare an application on a `serverId` and `environmentId`                                  |
| `PATCH`  | `/applications/:id` | `ADMIN`, `DEVOPS`           | Update application `version`, `environmentId`, or `status`                                         |
| `DELETE` | `/applications/:id` | `ADMIN`, `DEVOPS`           | Remove application record (Soft-delete)                                                            |

#### Monitoring, Alerts & Dashboard (`/monitoring`, `/alerts`, `/dashboard`)

| Method   | Endpoint                          | Allowed Roles               | Purpose                                                                                                    |
| -------- | --------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `GET`    | `/monitoring/servers/:id/metrics` | `ADMIN`, `DEVOPS`, `VIEWER` | Fetch time-series CPU/RAM/uptime points (`?limit=30&from=&to=`)                                            |
| `POST`   | `/monitoring/simulate`            | `ADMIN`, `DEVOPS`           | Manual trigger to force one immediate metric generation tick (useful for live demos)                       |
| `GET`    | `/alert-rules`                    | `ADMIN`, `DEVOPS`, `VIEWER` | List configured alert rules (filterable by `?serverId=`)                                                   |
| `POST`   | `/alert-rules`                    | `ADMIN`, `DEVOPS`           | Create per-server rule (`serverId`, `metricType`: `CPU`/`RAM`, `threshold`, `severity`)                    |
| `PATCH`  | `/alert-rules/:id`                | `ADMIN`, `DEVOPS`           | Update rule threshold or severity                                                                          |
| `DELETE` | `/alert-rules/:id`                | `ADMIN`, `DEVOPS`           | Delete alert rule (Soft-delete)                                                                            |
| `GET`    | `/alerts`                         | `ADMIN`, `DEVOPS`, `VIEWER` | List alert history (filterable by `?status=&severity=&serverId=`)                                          |
| `PATCH`  | `/alerts/:id/acknowledge`         | `ADMIN`, `DEVOPS`           | Transition `OPEN` alert to `ACKNOWLEDGED`                                                                  |
| `PATCH`  | `/alerts/:id/resolve`             | `ADMIN`, `DEVOPS`           | Transition `OPEN` or `ACKNOWLEDGED` alert to `RESOLVED`                                                    |
| `GET`    | `/dashboard/summary`              | `ADMIN`, `DEVOPS`, `VIEWER` | Aggregated counts (projects, servers up/down, apps, open/critical alerts) + recent alerts & fleet averages |
