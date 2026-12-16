*This project has been created as part of the 42 curriculum by yael-oua, cbayousf, slakhrou, fbelkass, hainouss.*

# ft_transcendence — Subol

## Description

**Subol** is a trip-planning and travel-sharing web application. Its goal is to make organizing trips easier by bringing destinations, activities, itineraries and friends together in one place. Users can create trips, invite friends, plan activities, share posts and pictures, and communicate in real time.

The platform also provides an Explore section for discovering destinations and activities, a personal checklist for trip preparation, a safety and first-aid page, and an administration area for managing users, permissions and platform activity.

### Key features

- Public landing page with introductory content, static destination highlights and navigation to sign-up or destination discovery.
- User registration, login and logout with JWT-based authentication.
- Google sign-in and account creation through OAuth 2.0.
- Password recovery by email.
- User profiles, profile pictures and profiles of other users, available to signed-in users.
- A user dashboard with personal statistics, featured destinations, upcoming trips, friends and quick actions.
- Public Privacy Policy and Terms of Service pages linked from registration.
- Trip groups (our organization system) managed by their creators.
- Trip creation, editing, deletion and management.
- Join requests submitted by users and reviewed by the trip creator, who can accept or reject them.
- Participant management, including membership status and access to shared trip resources.
- Group conversations available to the trip creator and accepted participants.
- Itineraries and activity planning.
- Explore section with Moroccan destinations and activities.
- Destination details, images and maps, with search, filters, sorting and pagination.
- Posts and social feed with likes and comments.
- File upload and management.
- Friends system and real-time chat.
- Online presence and real-time notifications.
- Trip checklist and progress tracking.
- Safety page with first-aid information and emergency guidance.
- Admin dashboard with user management, role management and analytics.

## Instructions

### Prerequisites

| **Tool** | **Version (tested with)** |
| -------- | ------------------------- |
| Docker Engine | 29.9.3 |
| Docker Compose plugin (`docker compose`) | v5.7.1 |
| GNU Make | 4.3 |
| Browser | Google Chrome, Brave and Safari |

You also need:

- A configured `.env` file containing the environment variables required by the application.
- OAuth 2.0 client credentials from the configured provider.
- Email service credentials for password recovery.

No local PostgreSQL installation is needed when using the Docker Compose setup.

### Setup and run

1. Clone the repository and enter it:

   ```bash
   git clone <repository-url> ft_transcendence
   cd ft_transcendence
   ```

2. Create the environment file:

   ```bash
   cp .env.example .env
   ```

3. Fill in the required values in `.env`.

   | **Variables** | **Purpose** |
   | ------------- | ----------- |
   | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL` | PostgreSQL database credentials and Prisma connection string |
   | `JWT_SECRET` | Secret used to sign JWT authentication tokens |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `FRONTEND_URL` | Google OAuth 2.0 client credentials, callback URL, and frontend redirect URL |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | SMTP email service configuration used to send password reset links |
   | `ADMIN_NAME`, `ADMIN_LAST_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Initial administrator account credentials |

4. Build and start the application:

   ```bash
   make
   ```

5. Check that the containers are running:

   ```bash
   docker compose ps
   ```

6. Open the application in your browser at `https://localhost:8443` (accept the self-signed SSL certificate warning on first visit).

### Useful Docker commands

| **Command** | **Effect** |
| ----------- | ---------- |
| `docker compose up --build` | Build the images and start the containers |
| `docker compose up -d` | Start the containers in the background |
| `docker compose down` | Stop and remove the containers |
| `docker compose logs -f` | Follow the container logs |
| `docker compose ps` | List the running containers |
| `docker compose restart` | Restart the services |
| `docker compose down -v` | Stop the containers and remove their volumes |

**Warning:** `docker compose down -v` deletes the volumes, including persistent database data and any uploaded files stored in them.

## Team Information

| **Member** | **Role(s)** | **Responsibilities** |
| ---------- | ----------- | -------------------- |
| **cbayousf** | Technical Lead / Architect / Developer | Technical architecture, technology choices, code quality, code reviews, landing page, authentication, password recovery, user dashboard, user profiles and legal pages. |
| **hainouss** | Product Owner / Developer | Explore section, destinations, activities and related discovery features. |
| **yael-oua** | Developer | Administration, advanced permissions, analytics, checklist and safety page. |
| **slakhrou** | Developer | Trips, itineraries, participants, posts and feed, file uploads. |
| **fbelkass** | Project Manager / Developer | Real-time features, chat, friends and notifications. |

## Project Management

- **Work organization:** The project was divided into functional areas. Each member was responsible for specific features, including frontend, backend and database work. Shared features were integrated between members.
- **Meetings:** Team meetings were used to discuss progress, resolve blocking issues and coordinate integration.
- **Tools:** Git and GitHub were used for version control, branches, commits and code integration.
- **Communication:** Todoist and Discord were used for team communication and coordination.

## Technical Stack

| **Layer** | **Technologies** |
| --------- | ---------------- |
| **Frontend** | React 19, TypeScript, Vite, React Router, Tailwind CSS, Recharts, Lucide React |
| **Backend** | NestJS, TypeScript, REST API, JWT authentication, OAuth 2.0, Socket.IO |
| **Database** | PostgreSQL 16 |
| **ORM** | Prisma |
| **Real-time communication** | Socket.IO / WebSockets |
| **Infrastructure** | Docker Compose, Dockerfiles, Nginx |
| **Maps** | Leaflet |

### Why these choices

- **React + TypeScript:** React provides a component-based way to build interactive interfaces. TypeScript adds types, making the code easier to maintain and helping catch errors during development.
- **Vite:** Provides the frontend development server and builds the application for production.
- **NestJS:** A structured Node.js framework that organizes the backend into modules, controllers, services and guards. It also provides dependency injection and tools for authentication and validation.
- **PostgreSQL:** A relational database suited to structured data such as users, trips, participants, destinations, activities and messages. Foreign keys and constraints help maintain data consistency.
- **Prisma:** An ORM between the backend and PostgreSQL, with schema management and migrations.
- **JWT:** The frontend sends the access token with protected API requests, and the backend verifies it before allowing access.
- **Socket.IO:** Used for real-time chat, notifications and online presence.
- **Docker Compose:** Runs the frontend, backend and database as separate services connected through a Docker network.
- **Nginx:** Acts as a reverse proxy and entry point for requests to the application.

### Architecture

The application runs as four Docker Compose services on one bridge network (`subol_network`). Only Nginx is reachable from the host, on port `8443`. The frontend, backend and database are reachable only through that network.

```text
                                  ┌──────────────────────────────────┐
                                  │             Browser              │
                                  │   React  Socket.IO client        │
                                  └──────────────────────────────────┘
                                                   │
                                                   │ HTTPS / WSS  ·  https://localhost:8443
                                                   ▼
                                  ┌──────────────────────────────────┐
                                  │              nginx               │
                                  │ TLS termination · reverse proxy  │
                                  │   host :8443 → container :443    │
                                  └──────────────────────────────────┘
                                                   │
                     ┌─────────────────────────────┴───────────────────────────┐
                     │ /                                                       │ /api/ · /uploads/ · /socket.io/
                     ▼                                                         ▼
    ┌──────────────────────────────────┐                      ┌──────────────────────────────────┐
    │             frontend             │                      │             backend              │
    │  React build served by serve -s  │                      │  NestJS · REST API · Socket.IO   │
    │              :2000               │                      │              :3000               │
    └──────────────────────────────────┘                      └──────────────────────────────────┘
                                                                               │
                                                           ┌───────────────────┴───────────────────┐
                                                           │ Prisma                                │ file system
                                                           ▼                                       ▼
                                          ┌──────────────────────────────────┐    ┌──────────────────────────────────┐
                                          │             postgres             │    │             uploads              │
                                          │          PostgreSQL 16           │    │           /app/uploads           │
                                          │      volume: postgres_data       │    │      volume: uploaded_files      │
                                          └──────────────────────────────────┘    └──────────────────────────────────┘
```

## Database Schema

We use **PostgreSQL 16** with **Prisma** as the ORM. The diagrams show the key fields of each table; the complete schema is in [backend/prisma/schema.prisma](backend/prisma/schema.prisma).

**Legend:** `PK` primary key · `FK` foreign key · `UK` unique · `?` optional (nullable) · `1 ── N` one-to-many

### Users and authentication

```text
┌──────────────────────────────────┐        ┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│               Role               │─1────N─│               User               │─1────1─│             Profile              │
├──────────────────────────────────┤        ├──────────────────────────────────┤        ├──────────────────────────────────┤
│ id                uuid        PK │        │ id                uuid        PK │        │ id                uuid        PK │
│ name              string      UK │        │ roleId            uuid        FK │        │ userId            uuid     FK,UK │
│ description       text?          │        │ email             string      UK │        │ userName          string      UK │
└──────────────────────────────────┘        │ passwordHash      string?        │        │ firstName         string         │
                                            │ isActive          boolean        │        │ lastName          string         │
                                            └──────────────────────────────────┘        │ avatarUrl         string?        │
                                                              │                         │ bio               text?          │
                                                              │                         └──────────────────────────────────┘
                                                              │
                      ┌───────────────────────────────────────┼───────────────────────────────────────┐
                      │ 1:N                                   │ 1:N                                   │ 1:1
                      ▼                                       ▼                                       ▼
    ┌──────────────────────────────────┐    ┌──────────────────────────────────┐    ┌──────────────────────────────────┐
    │             Session              │    │           OAuthAccount           │    │        PasswordResetToken        │
    ├──────────────────────────────────┤    ├──────────────────────────────────┤    ├──────────────────────────────────┤
    │ id                uuid        PK │    │ id                uuid        PK │    │ id                uuid        PK │
    │ userId            uuid        FK │    │ userId            uuid        FK │    │ userId            uuid     FK,UK │
    │ tokenHash         string         │    │ provider          string         │    │ tokenHash         string      UK │
    │ expiresAt         datetime       │    │ providerAccountId string         │    │ expiresAt         datetime       │
    └──────────────────────────────────┘    └──────────────────────────────────┘    └──────────────────────────────────┘
```

### Friends and notifications

```text
                ┌──────────────────────────────────┐
                │               User               │
                ├──────────────────────────────────┤
                │ id                uuid        PK │
                └──────────────────────────────────┘
                                  │
                  ┌───────────────┴───────────────────────┐
                  │ 1:N (sender / receiver)               │ 1:N (recipient / actor)
                  ▼                                       ▼
┌──────────────────────────────────┐    ┌──────────────────────────────────┐
│            Friendship            │    │           Notification           │
├──────────────────────────────────┤    ├──────────────────────────────────┤
│ id                uuid        PK │    │ id                uuid        PK │
│ senderId          uuid        FK │    │ userId            uuid        FK │
│ receiverId        uuid        FK │    │ actorId           uuid        FK │
│ pairKey           string      UK │    │ type              enum           │
│ status            enum           │    │ entityType        string?        │
└──────────────────────────────────┘    │ entityId          uuid?          │
                                        │ isRead            boolean        │
                                        └──────────────────────────────────┘
```

### Chat

```text
┌──────────────────────────────────┐        ┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│               User               │─1────N─│        ConversationMember        │─N────1─│           Conversation           │
├──────────────────────────────────┤        ├──────────────────────────────────┤        ├──────────────────────────────────┤
│ id                uuid        PK │        │ conversationId    uuid     PK,FK │        │ id                uuid        PK │
└──────────────────────────────────┘        │ userId            uuid     PK,FK │        │ type              enum           │
                                            │ joinedAt          datetime       │        │ name              string?        │
                                            │ lastReadAt        datetime?      │        │ directKey         string?     UK │
                                            └──────────────────────────────────┘        │ tripId            uuid?    FK,UK │
                                                                                        └──────────────────────────────────┘
                                                                                                          │
                                                                                                          │
                                                                                                          │ 1:N
                                                                                                          ▼
                                                                                        ┌──────────────────────────────────┐
                                                                                        │             Message              │
                                                                                        ├──────────────────────────────────┤
                                                                                        │ id                uuid        PK │
                                                                                        │ conversationId    uuid        FK │
                                                                                        │ senderId          uuid        FK │
                                                                                        │ content           text?          │
                                                                                        │ sentAt            datetime       │
                                                                                        └──────────────────────────────────┘
```

### Trips (organizations)

```text
┌──────────────────────────────────┐        ┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│           Destination            │─1────N─│               Trip               │─N────1─│               User               │
├──────────────────────────────────┤        ├──────────────────────────────────┤        ├──────────────────────────────────┤
│ id                uuid        PK │        │ id                uuid        PK │        │ id                uuid        PK │
│ name              string         │        │ creatorId         uuid        FK │        └──────────────────────────────────┘
│ region            enum           │        │ mainDestinationId uuid        FK │
│ season            enum?          │        │ title             string         │
│ latitude          float?         │        │ startDate         datetime       │
│ longitude         float?         │        │ endDate           datetime       │
│ mainImageUrl      string?        │        │ status            enum           │
└──────────────────────────────────┘        │ maxParticipants   int            │
                                            └──────────────────────────────────┘
                                                              │
                      ┌───────────────────────────────────────┼───────────────────────────────────────┐
                      │ 1:N                                   │ 1:N                                   │ 1:N
                      ▼                                       ▼                                       ▼
    ┌──────────────────────────────────┐    ┌──────────────────────────────────┐    ┌──────────────────────────────────┐
    │         TripParticipant          │    │          ItineraryItem           │    │        TripChecklistItem         │
    ├──────────────────────────────────┤    ├──────────────────────────────────┤    ├──────────────────────────────────┤
    │ userId            uuid     PK,FK │    │ id                uuid        PK │    │ userId            uuid     PK,FK │
    │ tripId            uuid     PK,FK │    │ tripId            uuid        FK │    │ tripId            uuid     PK,FK │
    │ status            enum           │    │ destinationId     uuid        FK │    │ categoryId        int         PK │
    │ requestedAt       datetime       │    │ activityId        uuid        FK │    │ itemId            string      PK │
    └──────────────────────────────────┘    │ title             string         │    │ checked           boolean        │
                                            │ startAt           datetime       │    └──────────────────────────────────┘
                                            │ endAt             datetime       │
                                            │ order             int            │
                                            └──────────────────────────────────┘
```

### Explore

```text
┌──────────────────────────────────┐        ┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│           Destination            │─1────N─│       DestinationActivity        │─N────1─│             Activity             │
├──────────────────────────────────┤        ├──────────────────────────────────┤        ├──────────────────────────────────┤
│ id                uuid        PK │        │ destinationId     uuid     PK,FK │        │ id                uuid        PK │
│ name              string         │        │ activityId        uuid     PK,FK │        │ name              string         │
│ region            enum           │        └──────────────────────────────────┘        │ category          enum?          │
│ season            enum?          │                                                    │ difficulty        enum?          │
│ latitude          float?         │                                                    │ imageUrl          string?        │
│ longitude         float?         │                                                    └──────────────────────────────────┘
│ mainImageUrl      string?        │
└──────────────────────────────────┘
                  │
                  │
                  │ 1:N
                  ▼
┌──────────────────────────────────┐
│         DestinationImage         │
├──────────────────────────────────┤
│ id                uuid        PK │
│ destinationId     uuid        FK │
│ imageUrl          string         │
└──────────────────────────────────┘
```

### Posts and files

```text
┌──────────────────────────────────┐        ┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│               User               │─1────N─│               Post               │─N─0..1─│               Trip               │
├──────────────────────────────────┤        ├──────────────────────────────────┤        ├──────────────────────────────────┤
│ id                uuid        PK │        │ id                uuid        PK │        │ id                uuid        PK │
└──────────────────────────────────┘        │ authorId          uuid        FK │        └──────────────────────────────────┘
                                            │ tripId            uuid?       FK │
                                            │ content           text           │
                                            └──────────────────────────────────┘
                                                              │
                      ┌───────────────────────────────────────┼───────────────────────────────────────┐
                      │ 1:N                                   │ 1:N                                   │ 1:N
                      ▼                                       ▼                                       ▼
    ┌──────────────────────────────────┐    ┌──────────────────────────────────┐    ┌──────────────────────────────────┐
    │             PostLike             │    │           PostComment            │    │               File               │
    ├──────────────────────────────────┤    ├──────────────────────────────────┤    ├──────────────────────────────────┤
    │ userId            uuid     PK,FK │    │ id                uuid        PK │    │ id                uuid        PK │
    │ postId            uuid     PK,FK │    │ postId            uuid        FK │    │ uploaderId        uuid        FK │
    └──────────────────────────────────┘    │ userId            uuid        FK │    │ postId            uuid?       FK │
                                            │ content           text           │    │ storedName        string      UK │
                                            └──────────────────────────────────┘    │ mimeType          string         │
                                                                                    │ fileSize          int            │
                                                                                    └──────────────────────────────────┘
```

### Enums

| **Enum** | **Values** |
| -------- | ---------- |
| `TripStatus` | `DRAFT`, `PLANNED`, `IN_PROGRESS`, `COMPLETED` |
| `ParticipantStatus` | `PENDING`, `ACCEPTED`, `REJECTED` |
| `FriendshipStatus` | `PENDING`, `ACCEPTED` |
| `ConversationType` | `DIRECT`, `GROUP` |
| `TripDifficulty` | `BEGINNER`, `INTERMEDIATE`, `EXPERT` |
| `ActivityCategory` | `WINTER_SPORTS`, `WATER_SPORTS`, `RELAXATION`, `DESERT_SPORTS`, `MOUNTAIN_SPORTS` |
| `Season` | `SPRING`, `SUMMER`, `AUTUMN`, `WINTER` |
| `Region` | The 12 regions of Morocco, e.g. `MARRAKECH_SAFI`, `SOUS_MASSA`, `DRAA_TAFILALET` |
| `NotificationType` | Friend requests, trip join requests, trip updates/deletion/publishing, itinerary updates, post likes and comments (14 types) |

## Features List

| **Feature** | **Description** | **Team member(s)** |
| ----------- | --------------- | ------------------ |
| Landing page | Introductory page with static destination highlights and navigation | cbayousf |
| Authentication | Registration, login, logout and protected access using JWT | cbayousf |
| OAuth 2.0 | Google sign-in and account creation | cbayousf |
| Password recovery | Reset a forgotten password through an emailed link | cbayousf |
| User profiles | Edit your profile and avatar; view other users' profiles while signed in | cbayousf |
| User dashboard | Personal statistics, featured destinations, upcoming trips, friends and quick actions | cbayousf |
| Legal pages | Public Privacy Policy and Terms of Service pages linked from registration | cbayousf |
| Organizations (trip groups) | Create and manage trip groups, their members and shared plans | slakhrou |
| Trip management | Create, edit, delete, and discover trips | slakhrou |
| Trip participants | Submit join requests, review pending requests, accept or reject applicants, and manage accepted participants | slakhrou |
| Itineraries | Organize activities and plans inside a trip | slakhrou |
| Explore | Discover destinations and activities | hainouss |
| Destinations | Destination details, images and maps | hainouss |
| Activities | Browse and manage activities | hainouss |
| Advanced search | Search, filters, sorting and pagination | hainouss |
| Social feed | Create, edit and delete posts, with attachments and pagination | slakhrou |
| Likes and comments | Interact with posts | slakhrou |
| File uploads | Upload and manage images and post media | slakhrou |
| Friends | manage friendships | fbelkass |
| Real-time chat | Exchange messages through WebSockets | fbelkass |
| Online presence | Display users' online status | fbelkass |
| Notifications | Real-time application notifications | fbelkass |
| Administration | Manage users and the platform | yael-oua |
| Advanced permissions | Role-based access control | yael-oua |
| Analytics dashboard | Platform statistics and charts | yael-oua |
| Trip checklist | Search for users and manage items and track preparation progress | yael-oua |
| Safety page | First aid, emergency guidance and travel safety tips | yael-oua |

## Modules

Major modules are worth 2 points and Minor modules 1 point.

| **#** | **Module** | **Type** | **Points** | **Team member(s)** |
| ----- | ---------- | -------- | ---------: | ------------------ |
| 1 | Use a framework for both frontend and backend | Major | 2 | All |
| 2 | Real-time features using WebSockets or similar technology | Major | 2 | fbelkass |
| 3 | Allow users to interact with other users | Major | 2 | fbelkass |
| 4 | Standard user management and authentication | Major | 2 | cbayousf |
| 5 | Advanced permissions system | Major | 2 | yael-oua |
| 6 | Organization system | Major | 2 | slakhrou |
| 7 | Use an ORM for the database | Minor | 1 | All |
| 8 | Complete notification system | Minor | 1 | fbelkass |
| 9 | Advanced search with filters, sorting and pagination | Minor | 1 | hainouss |
| 10 | File upload and management system | Minor | 1 | slakhrou |
| 11 | Support for additional browsers | Minor | 1 | All |
| 12 | Remote authentication using OAuth 2.0 | Minor | 1 | cbayousf |
| 13 | User activity analytics and insights dashboard | Minor | 1 | yael-oua |
| 14 | Custom module: Password recovery | Minor | 1 | cbayousf |
| 15 | Custom module: Social Feed and Posts | Minor | 1 | slakhrou |
| 16 | Custom module: Destination & Activity Discovery | Minor | 1 | hainouss |
| | **Total (6 Major, 10 Minor)** | | **22** | |

### Justification and implementation

**1. Frameworks for frontend and backend (Major).** The application needs a structured frontend and backend to support its features.

- React with TypeScript and Vite for the frontend.
- NestJS with TypeScript for the backend.
- The frontend communicates with the backend through REST API endpoints.

**2. Real-time features (Major).** Users receive updates without refreshing the page.

- WebSocket communication using Socket.IO.
- Handling of client connections and disconnections.
- Broadcasting messages and updates to the relevant users.
- Real-time chat, notifications and online presence.

**3. User interaction (Major).** Users need to communicate while organizing trips.

- Chat system for sending and receiving messages.
- User profile pages.
- Friends system to add and remove friends, with a friends list.
- Online status indicators.

**4. Standard user management and authentication (Major).** Users need to create accounts and manage their personal information.

- Registration and login.
- Logout and session cleanup.
- Profile updates.
- Avatar upload, with a default avatar when none is provided.
- Own and other-user profile pages for signed-in users, plus friends and online status.
- Protected routes and authenticated API requests using JWT.

**5. Advanced permissions system (Major).** Different users need different levels of access.

- Viewing, editing and deleting users.
- Role management with `ADMIN`, `MODERATOR` and `USER`.
- Permission constants assigned to each role.
- NestJS decorators and guards protecting backend endpoints.
- Different views and actions depending on the user's role.
- Ownership checks for operations that depend on resource ownership.

**6. Organization system (Major).** In Subol, an organization is a **trip**: a group of users managed by a creator who acts as the organization owner.

- Create, view, edit, and delete trips.
- Users can submit requests to join a trip.
- The trip creator can review pending requests and accept or reject applicants.
- Accepted users become trip participants, while rejected or pending users do not receive member access.
- The creator can manage participants and remove members.
- The creator and accepted participants can access shared trip resources, including itineraries, checklists and the associated group conversation.
- Access to private trip features is controlled according to the user's membership status.

**7. ORM (Minor).** Prisma is used with PostgreSQL.

- Database models defined in the Prisma schema.
- Queries and updates through Prisma Client.
- Relationships between entities.
- Database migrations.

**8. Complete notification system (Minor).** Users are informed about relevant actions.

- Notifications for creation, update and deletion actions.
- Notifications are stored in the database.
- Real-time delivery through Socket.IO.

**9. Advanced search (Minor).** Users can find relevant content quickly.

- Search for destinations and activities.
- Filtering and sorting of results.
- Pagination.

**10. File upload and management (Minor).** Users can manage files linked to their content.

- Upload of supported file types, including images.
- Type, format and size validation on the client and server.
- Secure storage and access control.
- Image previews where applicable.
- Upload progress tracking.
- File retrieval, deletion and cleanup.

**11. Additional browser support (Minor).**

The application supports modern browsers:

- **Google Chrome:** Main browser.
- **Brave and Safari:** Additional supported browsers.
- **Firefox:** Tested for compatibility.

**Browser Compatibility Notes:**
- Safari: Slightly greyish-green appearance, dark grey native select, light grey hover, and grey date picker.
- Chrome: Dark grey appearance, blue and black native select, and white date picker.
- Firefox: Different self-signed certificate warning, black date picker with red text, and blue native select hover.

**12. Remote authentication with OAuth 2.0 (Minor).** Users can sign in through an external identity provider.

- Provider: Google (Google OAuth 2.0 via `passport-google-oauth20`).
- OAuth 2.0 authorization flow and callback handling.
- Linking the external identity to an application account.

**13. User activity analytics dashboard (Minor).** Administrators need an overview of platform activity.

- KPI cards with key statistics.
- User growth and trip growth over a seven-day period.
- Charts built with Recharts from backend data.

### Modules of choice

**14. Custom Minor module: Password recovery**

Users who forget their password can regain access to their existing account.

*Implementation:*

- The user requests a reset with their registered email address.
- The system generates a secure, temporary reset token.
- A reset link is sent by email.
- The user sets a new password using the token.
- The backend validates the token before allowing the change.
- The new password is hashed before being stored.

*Why we chose it:* Account recovery is an important part of a complete authentication experience. Users should be able to recover their account securely without depending on an administrator or creating a new one.

*Technical challenges:*

- Generating unpredictable, temporary tokens.
- Validating tokens before sensitive account changes.
- Integrating email delivery into the authentication workflow.
- Preventing unauthorized password changes.
- Storing passwords securely.

*Value to the project:* It improves account accessibility, security and user experience.

*Why Minor:* It involves meaningful technical work (email integration, token generation and validation, password hashing) but has a narrower scope than a full authentication or account management system.


**15. Custom Minor module: Social Feed and Posts**

*Description:*

   We implemented a social feed that allows users to share their travel experiences, publish posts with text and file attachments, interact with other users' publications, and participate in discussions through comments and likes.

*Why we chose this module:*

- Travel is not only about planning trips; it is also about sharing experiences and discovering places through other travelers. We chose this module to make SUBOL more than a trip-planning platform by adding a social dimension where users can share their adventures, photos, recommendations and travel updates.

*Technical challenges addressed:*

- Designing a post management system connected to user accounts and, optionally, trips.

- Implementing file attachment handling, including upload validation and secure file management.

- Developing interactions such as liking and unliking posts, creating comments, editing and deleting content.

- Implementing paginated feed retrieval to efficiently display posts as the number of publications grows.

- Enforcing access control and ownership rules to ensure users can only perform authorized actions.

- Integrating posts with trip participation and privacy rules so that trip-related content is only accessible to authorized members.

How it adds value to the project:

- The social feed encourages users to share travel experiences, exchange recommendations and interact with other travelers. It complements the trip organization features by connecting planning with real travel experiences and user-generated content.

*Why it qualifies as a Minor module:*

- Although it includes several interconnected features and requires frontend, backend, database and file-management work, its scope is more focused than a complete independent major module. It provides meaningful functionality and demonstrates technical skills in CRUD operations, relational database design, file uploads, pagination, authorization and user interaction without introducing the complexity of a full-scale social networking platform.

**16. Custom Minor module: Destination & Activity Discovery**

*Why we chose it:*

Destination discovery is a fundamental part of Subol. Without it, users would have no dedicated place to discover destinations, explore available activities or learn about places before deciding where to travel.

*Technical challenges:*

- Designing the relationship between destinations and activities.
- Managing and retrieving destination information and associated activities.
- Integrating geographical data and interactive maps.
- Connecting the frontend with backend APIs and database queries.

*Value to the project:*

This module gives users the information they need to discover Moroccan destinations, understand what each place offers and decide whether it suits their preferences before planning a trip.

*Why Minor:*

It involves database relationships, backend development, frontend integration and geographical visualization. It provides an essential part of Subol's functionality while remaining limited to destination and activity discovery rather than the complete trip-management system.







## Individual Contributions

### yael-oua — Developer

- **Advanced permissions:** Implemented role-based access control with `ADMIN`, `MODERATOR` and `USER` roles, defined permissions and protected backend routes using NestJS guards.
- **User management:** Worked on the administration interface, role management and administrative actions.
- **Analytics:** Worked on the analytics dashboard, including KPI cards and user and trip growth charts.
- **Trip checklist:** Implemented checklist management and progress tracking, with access restricted by ownership rules.
- **Safety page:** Developed the page with first-aid information, emergency guidance and travel safety tips.
- **Challenges & solutions:** Ensuring strict separation between `ADMIN`, `MODERATOR`, and `USER` capabilities without breaking shared trip or checklist endpoints required combining role-based NestJS guards with resource ownership checks and consistent frontend route protection.

### cbayousf — Technical Lead / Architect / Developer

- **Authentication:** Implemented user registration, login, Google OAuth sign-in, logout and protected access.
- **Password recovery:** Implemented the password reset flow.
- **Landing page and user dashboard:** Implemented the public landing page and the signed-in user's dashboard.
- **Profiles and legal pages:** Implemented own and other-user profile pages, the Privacy Policy, and the Terms of Service.
- **Architecture:** Responsible for the technical architecture and technology choices.
- **Code quality:** Coordinated code reviews and helped maintain consistency.
- **Integration:** Supported the team with technical decisions and integration between modules.
- **Challenges & solutions:** Coordinating OAuth 2.0 account linking alongside standard email/password login and temporary password reset tokens required careful handling of nullable password hashes, token hashing/expiration, and secure cookie/JWT validation across Nginx HTTPS proxying.

### hainouss — Product Owner / Developer

- **Explore:** Developed the section for discovering destinations and activities.
- **Destinations:** Worked on destination information, details, maps and images.
- **Activities:** Worked on activity discovery and management.
- **Discovery experience:** Implemented search, filtering and sorting.
- **Challenges & solutions:** Keeping destination and activity filtering, sorting, and pagination fast and consistent across both the Explore views and interactive Leaflet maps required structuring clean Prisma query filters and synchronizing URL/UI filter states.

### slakhrou — Developer

- **Trips (organization system):** Create, edit, delete, and discover trips, and manage their members.
- **Planning:** Management of itineraries, activities and participants.
- **Posts and feed:** Post creation, editing and deletion, likes, comments, attachments and feed pagination.
- **File uploads:** Image upload, validation, storage, retrieval, deletion, cleanup and progress tracking.
- **Challenges & solutions:** Managing ordered itinerary items (`(tripId, order)` uniqueness) and securing file uploads across Docker volumes required validating file MIME types/sizes on both client and server (`file-type` + Multer) and cleaning up orphaned files when posts or trips are deleted.

### fbelkass — Project Manager / Developer

- **Real-time features:** Real-time updates across clients, connection and disconnection handling, and efficient message broadcasting.
- **User interaction:** Basic chat system and friends system (add, remove and list friends).
- **Notifications:** Notifications for creation, update and deletion actions.
- **Challenges & solutions:**
**Challenges & solutions:** Socket.IO doesn't use HTTP auth guards, so I created a custom AuthIoAdapter to verify the JWT and make sure the user is active. For presence, I used a Map of user IDs to socket IDs so users stay online until all their tabs are disconnected. Finally, I used per-user rooms so messages, friend requests and notifications reach all the user's connected tabs and devices.

## Known Limitations

- OAuth 2.0 and password recovery depend on valid Google OAuth and SMTP email credentials in `.env`.
- Local deployment uses a self-signed TLS certificate for HTTPS on which requires accepting the browser security prompt on first visit.
- The application does not currently provide a reporting/feedback system for reporting inappropriate behavior or user issues. Users must contact an administrator directly through direct messages (DMs), which is less convenient and limits the ability to report issues through the application.

## Resources

- React: https://react.dev
- TypeScript: https://www.typescriptlang.org/docs/
- Vite: https://vite.dev/guide/
- NestJS: https://docs.nestjs.com/
- Prisma: https://www.prisma.io/docs
- PostgreSQL: https://www.postgresql.org/docs/
- Docker: https://docs.docker.com/
- Docker Compose: https://docs.docker.com/compose/
- Nginx: https://nginx.org/en/docs/
- Socket.IO: https://socket.io/docs/v4/
- OAuth 2.0: https://oauth.net/2/
- OWASP Web Security Testing Guide: https://owasp.org/www-project-web-security-testing-guide/

### AI usage

AI tools were used as assistants during development and learning. Suggestions were reviewed and tested by the team before being integrated into the project.

- **Learning:** Understanding the technologies used in the project by studying their official documentation and learning how to apply them, including NestJS, Prisma, React, JWT, Docker, Nginx, and WebSockets.
- **Development:** Help with debugging, understanding errors and exploring implementation approaches.
- **Testing and QA:** Generating test scenarios and reviewing application behavior, API endpoints and access permissions.
