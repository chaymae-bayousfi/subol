*This project has been created as part of the 42 curriculum by cbayousf, fbelkass, slakhrou, <yassmine_login>, <hajar_login>.*

# Subol

## Description

**Subol** is a social platform for planning and sharing outdoor trips across Morocco. Users find destinations and activities (hiking, desert, water and winter sports), plan group trips with a day-by-day itinerary, invite friends, chat in real time and share their adventures in a feed.

The goal is to replace the usual mix of group chats, spreadsheets and photo albums with one place to plan a trip, prepare for it and share it afterwards.

### Key features

- Secure sign up and login (email + password, Google OAuth 2.0), with password reset by email
- User profiles with avatar, bio and location, plus a public profile page for every user
- Friends system: send, accept and remove friend requests, suggestions, and online status
- Real-time chat: direct messages, an automatic group chat per trip, and read receipts
- Real-time notifications for friend requests, trip join requests, likes, comments and trip updates
- Explore destinations and activities by region, season, category and difficulty, with a map
- Trip planning: create and edit trips, set a day-by-day itinerary, manage participants (join requests, accept or reject, remove), and use a personal preparation checklist
- Social feed: posts with images and documents, likes and comments, and trip-specific posts
- Safety / first-aid guide for outdoor trips
- Role-based access (USER, MODERATOR, ADMIN) with an admin dashboard, user-growth analytics and user management
- Light and dark theme, and a responsive layout
- Privacy Policy and Terms of Service pages linked from the footer

## Instructions

### Prerequisites

- Docker Engine 24+ and the Docker Compose v2 plugin (`docker compose`)
- GNU Make
- Ports `8443` (HTTPS) and `5432` (Postgres, bound to localhost only) must be free
- Optional: a Google Cloud OAuth client (for "Sign in with Google") and an SMTP account (for password-reset emails)
- Latest stable Google Chrome

### Configuration

1. Clone the repository:
   ```bash
   git clone <repository-url> subol && cd subol
   ```
2. Create the environment file from the template. `.env` is ignored by Git.
   ```bash
   cp .env.example .env
   ```
3. Fill in `.env`:

   | Variable | Purpose |
   |---|---|
   | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Database credentials |
   | `DATABASE_URL` | Prisma connection string (host `postgres`, inside the Docker network) |
   | `JWT_SECRET` | Secret used to sign authentication tokens (use a long random string) |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Google OAuth 2.0 |
   | `FRONTEND_URL` | Public URL of the app, used for redirects and CORS |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | Outgoing email (password reset) |
   | `ADMIN_NAME`, `ADMIN_LAST_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account, created at startup |

### Run

```bash
make            # builds and starts every container (docker compose up -d --build)
```

Open **https://localhost:8443**. The certificate is self-signed, so the browser will ask you to accept it the first time.

Other commands:

```bash
make down       # stop the containers
make clean      # stop and remove the images
make fclean     # also remove the volumes (database + uploaded files)
make re         # clean, then start again
```

### Architecture

```
Browser ──HTTPS/WSS──► nginx (:8443, TLS) ──► frontend  (React build, :2000)
                                          └─► backend   (NestJS REST + Socket.IO, :3000) ──► PostgreSQL 16
```

Only nginx is reachable from outside. All browser traffic, including WebSockets, goes over TLS; traffic inside the Docker network is unencrypted.

## Team Information

<!-- TODO: confirm roles with the team -->

| Member | Role(s) | Responsibilities |
|---|---|---|
| **cbayousf** (Chaymae Bayousfi) | `<role>` + Developer | Authentication, profiles, user dashboard, landing page |
| **fbelkass** (Fatima-Ezzahra Belkasse) | `<role>` + Developer | Real-time chat, friends system, presence, notifications |
| **slakhrou** (Salma Lakhroub) | `<role>` + Developer | Trips, itinerary, participants, posts/feed, file uploads |
| **`<yassmine_login>`** (Yassmine El Ouali) | `<role>` + Developer | RBAC, admin dashboard, user management, checklist, safety page |
| **`<hajar_login>`** (Hajar Inouss) | `<role>` + Developer | Destinations, activities, explore page |

- **Product Owner:** `<name>`: defines the product vision, maintains the backlog, validates finished features.
- **Project Manager / Scrum Master:** `<name>`: organizes meetings, tracks deadlines, removes blockers.
- **Technical Lead / Architect:** `<name>`: defines the architecture and stack, reviews critical changes.
- **Developers:** all members.

## Project Management

<!-- TODO: adjust to what the team actually did -->

- **Work organization:** the project was split into feature areas, each owned by one member who built both the backend module and the frontend pages. Shared parts (Prisma schema, layout, socket setup) were changed together.
- **Git workflow:** each member works on a personal branch and opens a Pull Request to `main`. Another member reviews it before merging.
- **Meetings:** `<weekly / bi-weekly>` sync meetings on progress and blockers.
- **Tools:** GitHub (repository, Pull Requests, code review), `<GitHub Issues / Trello / Notion>` for task tracking.
- **Communication:** `<Discord / WhatsApp / Slack>`.

## Technical Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Tailwind CSS 4, shadcn/ui + Base UI components, React Hook Form + Yup, Recharts, Leaflet / React-Leaflet, Socket.IO client, Axios, Sonner |
| Backend | NestJS 12 (TypeScript), Passport (JWT + Google OAuth 2.0), class-validator / class-transformer, Socket.IO (`@nestjs/websockets`), Nodemailer, bcrypt, `@nestjs/schedule` |
| Database | PostgreSQL 16, Prisma ORM 7 (with the `pg` driver adapter) |
| Infrastructure | Docker + Docker Compose, nginx (TLS termination and reverse proxy for HTTP and WebSocket), Make |

**Why these choices**

- **React + Vite:** component-based UI with a large ecosystem and fast builds. TypeScript is shared with the backend.
- **NestJS:** clear module, controller and service structure that fits a five-person team, with first-class support for guards, validation pipes and WebSocket gateways.
- **PostgreSQL:** the data is highly relational (users ↔ trips ↔ destinations ↔ activities ↔ posts). We need foreign keys, cascades, unique constraints and transactions to avoid race conditions when several users act at once.
- **Prisma:** type-safe queries generated from one schema file, plus migrations.
- **Socket.IO:** rooms, automatic reconnection and acknowledgements for chat, presence and notifications.
- **nginx:** a single HTTPS entry point for the frontend, the REST API and WebSockets.

## Database Schema

Source of truth: [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma). Every primary key is a UUID unless noted.

```
Role 1───* User 1───1 Profile
            │ 1───* Session, OAuthAccount
            │ 1───1 PasswordResetToken
            │
            ├──* Friendship *──┤  (sender / receiver, status PENDING|ACCEPTED)
            │
            ├──* ConversationMember *──1 Conversation 1───* Message
            │                               └─0..1 Trip (group chat per trip)
            ├──* Notification (recipient + actor)
            │
            ├──* Trip (creator) 1───* ItineraryItem *──1 Destination / Activity
            │       │ 1───* TripParticipant *──1 User   (PENDING|ACCEPTED|REJECTED)
            │       │ 1───* TripChecklistItem
            │       └ *──1 Destination (main destination)
            │
            └──* Post 1───* PostLike, PostComment, File

Destination 1───* DestinationImage
Destination *───* Activity   (through DestinationActivity)
```

| Table | Key fields | Notes |
|---|---|---|
| `Role` | `name` (unique) | USER, MODERATOR, ADMIN |
| `User` | `email` (unique), `passwordHash` (bcrypt, nullable for OAuth-only accounts), `roleId`, `isActive`, `lastLoginAt` | |
| `Profile` | `userId` (unique), `userName` (unique), `firstName`, `lastName`, `bio`, `avatarUrl`, `location` | 1–1 with User |
| `Session` | `tokenHash`, `expiresAt` | Hashed refresh/session tokens |
| `OAuthAccount` | `provider`, `providerAccountId` (unique together) | Google login |
| `PasswordResetToken` | `tokenHash` (unique), `expiresAt` | |
| `Friendship` | `senderId`, `receiverId`, `pairKey` (unique), `status` | `pairKey` blocks duplicate requests in both directions |
| `Conversation` | `type` (DIRECT/GROUP), `directKey` (unique), `tripId` (unique, nullable) | |
| `ConversationMember` | PK (`conversationId`, `userId`), `lastReadAt` | Read receipts |
| `Message` | `conversationId`, `senderId`, `content`, `sentAt`, `readAt` | Indexed by (`conversationId`, `sentAt`) |
| `Notification` | `userId`, `actorId`, `type` (enum), `entityType`, `entityId`, `isRead` | |
| `Trip` | `title`, `startDate`, `endDate`, `status`, `difficulty`, `maxParticipants`, `mainDestinationId`, `creatorId` | |
| `TripParticipant` | PK (`userId`, `tripId`), `status` | |
| `ItineraryItem` | `tripId`, `order` (unique per trip), `startAt`, `endAt`, `destinationId`, `activityId` | |
| `TripChecklistItem` | PK (`userId`, `tripId`, `categoryId`, `itemId`), `checked` | |
| `Destination` | `name`, `region` (enum, 12 Moroccan regions), `latitude`, `longitude`, `season`, `difficulty` | |
| `Activity` | `name`, `category` (enum), `difficulty` | |
| `Post` / `PostLike` / `PostComment` | `authorId`, `tripId?`, `content` | |
| `File` | `storedName` (unique), `mimeType`, `fileSize`, `category` (IMAGE/DOCUMENT/OTHER), `postId?` | |

## Features List

| Feature | Description | Member(s) |
|---|---|---|
| Registration & login | Email + password with validation and a password-strength meter. Passwords hashed with bcrypt. JWT in an httpOnly cookie | cbayousf |
| Google OAuth 2.0 | "Continue with Google"; links to an existing account by email | cbayousf |
| Forgot / reset password | Single-use, hashed, expiring token sent by email | cbayousf |
| Profiles | Edit profile and avatar (default avatar if none), view other users' profiles | cbayousf |
| User dashboard | Stats, upcoming trips, featured destinations, friends | cbayousf |
| Landing page | Public presentation of the platform | cbayousf, `<yassmine_login>`, fbelkass |
| Friends | Send, accept, decline and remove requests; suggestions; friends list | fbelkass, slakhrou |
| Online presence | Real-time online/offline status through WebSockets | fbelkass |
| Real-time chat | Direct and trip group conversations, message history, unread counts, read receipts | fbelkass, slakhrou |
| Notifications | Real-time push plus a notifications page (read/unread) for friend, trip and post events | fbelkass |
| Destinations | Browse, filter (region, season, difficulty), detail page with gallery and map. Admins can create and edit | `<hajar_login>` |
| Activities | Browse and filter activities by category and difficulty, link them to destinations | `<hajar_login>` |
| Explore page | Discover destinations and activities | `<hajar_login>` |
| Trips | Create, edit and delete trips. Status, difficulty and participant limit | slakhrou |
| Itinerary | Ordered day-by-day plan linking destinations and activities | slakhrou |
| Trip participants | Join requests, approve or reject, leave, remove a participant | slakhrou |
| Posts & feed | Posts with files, likes, comments, trip posts | slakhrou |
| File uploads | Image and document upload with type and size checks on both client and server | slakhrou |
| Trip checklist | Per-user preparation checklist with progress | `<yassmine_login>` |
| Safety / first aid | Outdoor first-aid guide | `<yassmine_login>` |
| Roles & permissions | USER / MODERATOR / ADMIN guards on the API and role-based routes and layouts in the UI | `<yassmine_login>` |
| Admin dashboard | Platform stats and user-growth analytics charts | `<yassmine_login>` |
| User management | Admin CRUD on users: list, edit, change role, deactivate, delete | `<yassmine_login>` |
| Legal pages | Privacy Policy and Terms of Service, linked in the footer | `<name>` |
| Theme | Light/dark mode toggle | `<name>` |
| HTTPS / deployment | nginx TLS, WSS, Docker Compose, Makefile | fbelkass, `<name>` |

## Modules

| # | Module | Type | Points | Member(s) |
|---|---|---|---|---|
| 1 | Web: Use a framework for both the frontend and backend (React + NestJS) | Major | 2 | All |
| 2 | Web: Real-time features using WebSockets | Major | 2 | fbelkass, slakhrou |
| 3 | Web: Allow users to interact with other users (chat, profile, friends) | Major | 2 | fbelkass, cbayousf, slakhrou |
| 4 | User Management: Standard user management and authentication | Major | 2 | cbayousf, fbelkass |
| 5 | User Management: Advanced permissions system | Major | 2 | `<yassmine_login>` |
| 6 | Web: Use an ORM for the database (Prisma) | Minor | 1 | All |
| 7 | Web: Complete notification system | Minor | 1 | fbelkass |
| 8 | Web: File upload and management system | Minor | 1 | slakhrou |
| 9 | User Management: Remote authentication with OAuth 2.0 (Google) | Minor | 1 | cbayousf |
| | **Total** | | **14** | |

<!-- Optional extras to claim as bonus ONLY if they fully meet the subject: Custom design system (Minor), Advanced search with filters/sorting/pagination (Minor), User activity analytics dashboard (Minor). -->

### Justification and implementation

1. **Frontend + backend frameworks (Major).** React gives us reusable components and client-side routing for a page-heavy app. NestJS gives every feature the same structure (module, controller, service, DTO), so five people could work in parallel without stepping on each other. Each domain (`auth`, `trips`, `chat`, …) is its own Nest module in `backend/src/`, and each page has its own folder in `frontend/src/pages/`.

2. **Real-time with WebSockets (Major).** A travel group needs live coordination. We use Socket.IO gateways (`chat.gateway.ts`, `friends.gateway.ts`, `notifications.gateway.ts`, presence) behind a custom adapter (`common/socket-io.adapter.ts`) that authenticates each socket with the JWT cookie. Each user joins a personal room and each conversation has its own room, so messages are sent only to the people concerned. Disconnections update presence, and the client reconnects automatically through a shared `SocketProvider`. Everything goes over WSS through nginx.

3. **User interaction (Major).** This is the core of a social travel app.
   - **Chat:** direct conversations, keyed by a unique `directKey` so the same pair never gets two, plus an automatic group conversation per trip.
   - **Profiles:** `/profile` and `/users/:userId`.
   - **Friends:** a `Friendship` table with a unique `pairKey`, so duplicate or crossed requests are impossible.

4. **Standard user management (Major).** Users edit their profile, upload an avatar (with a default when none is set), add friends and see their online status, and every user has a profile page. Passwords are hashed with bcrypt, sessions use JWT in httpOnly cookies, and every input is validated with `class-validator` DTOs (backend) and React Hook Form + Yup (frontend).

5. **Advanced permissions (Major).** Moderation and content management (destinations, activities) need privileged users. Roles live in a `Role` table. A `RolesGuard` with a `@Roles()` decorator protects the API, and an admin user-management page offers user CRUD and role changes. On the frontend, `ProtectedRoute` and `RoleBasedLayout` show different navigation and pages for USER and for ADMIN/MODERATOR.

6. **ORM (Minor).** Prisma 7 with PostgreSQL gives typed queries, migrations and a single readable schema (`backend/prisma/schema.prisma`).

7. **Notification system (Minor).** Users must not miss trip join requests or new friend requests. Every create, update or delete event (friend request/accept, trip join request/approve/reject, participant left or removed, trip or itinerary updated, post liked or commented, trip post) creates a `Notification` row. The row is pushed in real time to the recipient's socket room and listed on `/notifications` with read/unread state.

8. **File upload and management (Minor).** Users share trip photos and documents. A Multer interceptor checks size and MIME type, and the real file type is detected from the file bytes (`file-type`). Files are stored under random names on a Docker volume, linked to their uploader and post, and served only through the API. The UI shows previews and upload progress, and users can delete their own files.

9. **OAuth 2.0 (Minor).** Users can sign in with Google through `passport-google-oauth20`. Accounts are linked through the `OAuthAccount` table, with a cookie-based `state` store against CSRF.

## Individual Contributions

<!-- TODO: each member should review and expand their own section, especially the "Challenges" part -->

### cbayousf (Chaymae Bayousfi)
- Authentication: register, login, JWT guards, Google OAuth strategy, forgot/reset password
- Profile module and pages (own profile, public profile, edit dialog, avatar)
- User dashboard, landing page, auth pages and shared layout components
- **Challenges:** `<…>`

### fbelkass (Fatima-Ezzahra Belkasse)
- Real-time chat (gateway, service, REST endpoints, chat UI: conversation list, message groups, read receipts)
- Friends system (backend + gateway + friends page) and online presence
- Notifications (gateway, service, notifications page)
- nginx and socket client configuration for HTTPS/WSS
- **Challenges:** `<e.g. authenticating sockets with httpOnly cookies behind nginx; avoiding duplicate direct conversations under concurrent requests>`

### slakhrou (Salma Lakhroub)
- Trips, itinerary and trip-participant modules and all trip pages (overview, itinerary, participants, posts, edit)
- Posts, likes, comments and the feed
- File upload and management
- Trip group chat integration and friends UI work
- **Challenges:** `<…>`

### `<yassmine_login>` (Yassmine El Ouali)
- RBAC module (roles, guards, decorators), admin module and admin seeding
- Admin dashboard and user-management page
- Trip checklist (backend + page) and the safety / first-aid page
- **Challenges:** `<…>`

### `<hajar_login>` (Hajar Inouss)
- Destinations and activities modules (CRUD, filters)
- Explore page, destination cards and details, activity cards and filters, create/edit forms
- **Challenges:** `<…>`

## Resources

- [React documentation](https://react.dev/)
- [NestJS documentation](https://docs.nestjs.com/) (especially [Gateways](https://docs.nestjs.com/websockets/gateways), [Guards](https://docs.nestjs.com/guards) and [Validation](https://docs.nestjs.com/techniques/validation))
- [Prisma documentation](https://www.prisma.io/docs)
- [PostgreSQL documentation](https://www.postgresql.org/docs/16/)
- [Socket.IO documentation](https://socket.io/docs/v4/)
- [Passport.js](https://www.passportjs.org/) and [Google OAuth 2.0 for web servers](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Tailwind CSS](https://tailwindcss.com/docs) and [shadcn/ui](https://ui.shadcn.com/)
- [nginx WebSocket proxying](https://nginx.org/en/docs/http/websocket.html)
- [Docker Compose reference](https://docs.docker.com/compose/)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [GDPR overview](https://gdpr.eu/) (for the Privacy Policy)

### Use of AI

<!-- TODO: make this accurate for each member -->

AI assistants (`<ChatGPT / Claude / Copilot>`) were used as a support tool, never as a replacement for understanding:

- **Explanations and debugging:** understanding NestJS concepts (guards, gateways, interceptors), Prisma relations, and Socket.IO behavior behind nginx; reading error messages and console warnings.
- **Code review:** finding bugs in our own code and cross-checking modules between teammates (for example the chat and notification flows).
- **Repetitive tasks:** boilerplate DTOs, seed data, and Tailwind styling variations.
- **Documentation:** help structuring this README.

Every AI suggestion was read, tested and reviewed by at least one teammate before merging. Each member can explain the code in their own area.

## Known Limitations

- The TLS certificate is self-signed (development setup), so browsers show a warning on the first visit.
- `<add any others>`

## License

Educational project made at 1337 / 42 Network.
