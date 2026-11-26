<p align="center">
  <img src="frontend/public/chatex-logo.svg" width="72" alt="Chatex logo"/>
</p>

<h1 align="center">Chatex</h1>

<p align="center">
  A small social network: short posts ("shouts"), follows, reshouts, comments and live direct messages.<br/>
  <a href="https://chatex-five.vercel.app"><b>Live demo</b></a> &nbsp;|&nbsp;
  <a href="#run-it-locally">Run it locally</a> &nbsp;|&nbsp;
  <a href="#deep-dive-authentication">Auth deep dive</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white" alt="Java 21"/>
  <img src="https://img.shields.io/badge/Spring_Boot-6DB33F?logo=springboot&logoColor=white" alt="Spring Boot"/>
  <img src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white" alt="Next.js"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/WebSocket-STOMP-15233b" alt="WebSocket STOMP"/>
</p>

<p align="center">
  <img src="docs/screenshots/chatex-landing.jpg" width="100%" alt="Chatex landing page"/>
</p>

## Why I built it

Chatex is my **learning project for Java, Spring Boot and Docker**. I already knew my way around Next.js, so I used a
product I understand well (a Twitter-style feed with DMs) to learn the backend side properly: a REST API with
Spring Security and JWT, a relational data model with JPA, real-time messaging over WebSocket, Postgres in
Docker Compose, and tests on every layer.

Frontend and backend are two separate apps that only talk over HTTP and WebSocket, the way they would in a
real team.

## What it does

| | |
|---|---|
| <img src="docs/screenshots/chatex-feed.jpg" alt="Home feed"/> | **Feed.** Recent shouts from everyone, or only from people you follow. Like, comment, reshout or quote. |
| <img src="docs/screenshots/chatex-thread.jpg" alt="Shout with comments"/> | **Threads.** Every shout has its own page with the full comment thread underneath. |
| <img src="docs/screenshots/chatex-profile.jpg" alt="Profile page"/> | **Profiles.** Avatar, banner, bio, follower counts and tabs for shouts, comments, likes and media. |
| <img src="docs/screenshots/chatex-chat.jpg" alt="Direct messages"/> | **Direct messages.** One-to-one chats over STOMP/WebSocket with read receipts and message requests. |

**Light mode and mobile** work too:

<table>
<tr>
<td width="55%" valign="top"><img src="docs/screenshots/chatex-feed-light.jpg" width="100%" alt="Feed in light mode"/></td>
<td width="15%" valign="top"><img src="docs/screenshots/mobile/chatex-landing.jpg" width="100%" alt="Landing page on mobile"/></td>
<td width="15%" valign="top"><img src="docs/screenshots/mobile/chatex-feed.jpg" width="100%" alt="Feed on mobile"/></td>
<td width="15%" valign="top"><img src="docs/screenshots/mobile/chatex-profile.jpg" width="100%" alt="Profile on mobile"/></td>
</tr>
</table>

## Tech stack

| Layer | What I used |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Redux Toolkit + RTK Query, react-hook-form + zod, STOMP.js |
| Backend | Java 21, Spring Boot, Spring Security, Spring Data JPA / Hibernate, MapStruct, Lombok, jjwt |
| Real-time | Spring WebSocket with a STOMP message broker |
| Database | PostgreSQL (Docker Compose locally, Neon in production) |
| Media | Cloudinary for avatars, banners and shout images |
| Tests | JUnit + Spring Boot integration tests, Vitest unit/integration tests, Playwright end-to-end against a real backend and database |
| Delivery | Multi-stage Dockerfile for the backend, Vercel for the frontend, Render for the API |

## What I learned

- **Spring Security from the inside**: a custom filter chain, `OncePerRequestFilter` for JWT, and why the refresh token belongs in an `HttpOnly` cookie while the access token stays in memory.
- **Modelling a social graph in SQL**: follows, likes, reshouts, quotes and comments as JPA relations.
- **Authorization is not authentication**: every write checks that the caller owns the resource (deleting a shout, reading or deleting a chat).
- **WebSocket auth**: passing the JWT through the STOMP `CONNECT` frame, since browsers can't set headers on the WebSocket handshake.
- **Docker as the dev environment**: Postgres for local dev and a separate compose file for the E2E database, plus a slim multi-stage image for production that fits into 512 MB of RAM.

## Run it locally

Requirements: Docker, Node 20+, and either JDK 21 or just Docker for the backend.

```bash
# 1. Database
docker compose up -d

# 2. Backend (http://localhost:8080)
cd backend && ./mvnw spring-boot:run
#   or without a local JDK:
#   docker build -t chatex-api backend && docker run --network host -e SPRING_PROFILES_ACTIVE=prod \
#     -e PGHOST=localhost -e PGDATABASE=mydatabase -e PGUSER=myuser -e PGPASSWORD=secret chatex-api

# 3. Frontend (http://localhost:3000)
cd frontend && npm install --legacy-peer-deps
echo "NEXT_PUBLIC_BACKEND_URL=http://localhost:8080" > .env.local
npm run dev

# 4. Optional: demo users and shouts
python3 scripts/seed-demo.py
```

### Tests

```bash
cd backend && ./mvnw test           # JUnit + Spring Boot integration tests
cd frontend && npm run test:unit    # Vitest
cd frontend && npm run test:e2e     # Playwright against a real backend + Postgres in Docker
```

## Deployment

- **Frontend** on Vercel. `NEXT_PUBLIC_BACKEND_URL` points at the API.
- **Backend** on Render's free tier via [`render.yaml`](render.yaml) (Docker, 512 MB).
- **Database** on Neon's free Postgres. Connection values go into the `PG*` env vars.
- **Keep-alive**: [`.github/workflows/keep-alive.yml`](.github/workflows/keep-alive.yml) pings `/api/v1/health` every 10 minutes so the free instance never goes to sleep. Set the repository variable `BACKEND_URL` to enable it.

## Deep dive: authentication

The authentication layer supports **user registration** and **sign-in**, issuing a short-lived **access token** (15 min) in the response body and a long-lived **refresh token** (30 days) as an HttpOnly cookie. A dedicated refresh endpoint allows the client to obtain a new access token without re-authenticating.

#### Key Design Decisions

- **Access token** → sent in the JSON response body, stored client-side, attached via `Authorization: Bearer` header.
- **Refresh token** → set as an `HttpOnly` cookie (`refresh_jwt`), not accessible to JavaScript — mitigating XSS-based token theft.
- **Password hashing** → Spring Security's `DelegatingPasswordEncoder` (bcrypt by default).
- **Identity field** → `username` (unique), with additional uniqueness constraints on `email` and `phone`.
- **Token claims** → each JWT contains a `type_jwt` claim (`ACCESS` or `REFRESH`) to distinguish token types.
- **Signing** → HMAC-SHA256 with a shared secret key.

#### Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    participant Client as 📱 Frontend (Axios)
    participant Ctrl as AuthController
    participant USvc as UserService
    participant ASvc as AuthenticationService
    participant Mgr as AuthenticationManager
    participant JwtSvc as JwtService
    participant UDS as CustomUserDetailsService
    participant DB as 💾 Database

    %% ═══════════════════════════════════════
    %% SIGN-UP FLOW
    %% ═══════════════════════════════════════
    rect rgb(220, 245, 220)
        Note over Client, DB: 🔐 Sign-Up Flow — POST /api/v1/auth/sign-up

        Client ->> Ctrl: POST /api/v1/auth/sign-up<br/>(name, username, email, phone, key)
        Ctrl ->> USvc: createAccount(SignUpAccountRequestDto)

        Note over USvc, DB: Uniqueness Validation
        USvc ->> DB: existsUserByUsername(username)
        DB -->> USvc: false ✅
        USvc ->> DB: existsUserByEmail(email)
        DB -->> USvc: false ✅
        USvc ->> DB: existsUserByPhone(phone)
        DB -->> USvc: false ✅

        alt Username / Email / Phone already exists
            USvc -->> Ctrl: throw EntityExistsException
            Ctrl -->> Client: 409 Conflict (User already exists)
        else All fields unique
            Note right of USvc: passwordEncoder.encode(key)
            USvc ->> DB: save(User Entity)
            DB -->> USvc: Saved User (with UUID)
            USvc -->> Ctrl: User Entity

            Note over Ctrl, JwtSvc: Token Generation
            Ctrl ->> JwtSvc: createAccessTk(username, ACCESS)
            Note right of JwtSvc: JWT signed with HS256<br/>Expiry: 15 minutes<br/>Claim: type_jwt = ACCESS
            JwtSvc -->> Ctrl: Access JWT String

            Ctrl ->> JwtSvc: createRefreshTk(username, REFRESH)
            Note right of JwtSvc: JWT signed with HS256<br/>Expiry: 30 days<br/>Claim: type_jwt = REFRESH
            JwtSvc -->> Ctrl: Refresh JWT String

            Note over Ctrl: Set refresh_jwt as HttpOnly Cookie<br/>(Path=/, MaxAge=30 days, Secure=false)

            Ctrl -->> Client: 201 Created<br/>Body: { accessJwt, expiresIn: 900 }<br/>Cookie: refresh_jwt=<token>
        end
    end

    %% ═══════════════════════════════════════
    %% SIGN-IN FLOW
    %% ═══════════════════════════════════════
    rect rgb(220, 230, 255)
        Note over Client, DB: 🔑 Sign-In Flow — POST /api/v1/auth/sign-in

        Client ->> Ctrl: POST /api/v1/auth/sign-in<br/>(username, key)
        Ctrl ->> ASvc: authenticate(username, key)

        Note over ASvc, Mgr: Credential Validation via Spring Security
        ASvc ->> Mgr: authenticate(UsernamePasswordAuthenticationToken)

        Note over Mgr, UDS: The "Contract" Call
        Mgr ->> UDS: loadUserByUsername(username)
        UDS ->> DB: findByUsername(username)
        DB -->> UDS: User Entity
        UDS -->> Mgr: CustomUserDetails (w/ hashed key)

        Note right of Mgr: passwordEncoder.matches(rawKey, hashedKey)

        alt Credentials Invalid
            Mgr -->> ASvc: throw BadCredentialsException
            ASvc -->> Ctrl: Exception
            Ctrl -->> Client: 401 Unauthorized
        else Credentials Valid
            Mgr -->> ASvc: Authentication Success ✅

            Note over ASvc, UDS: Reload UserDetails
            ASvc ->> UDS: loadUserByUsername(username)
            UDS -->> ASvc: CustomUserDetails

            ASvc -->> Ctrl: UserDetails

            Note over Ctrl, JwtSvc: Token Generation (same as Sign-Up)
            Ctrl ->> JwtSvc: createAccessTk(username, ACCESS)
            JwtSvc -->> Ctrl: Access JWT (15 min)
            Ctrl ->> JwtSvc: createRefreshTk(username, REFRESH)
            JwtSvc -->> Ctrl: Refresh JWT (30 days)

            Note over Ctrl: Set refresh_jwt as HttpOnly Cookie

            Ctrl -->> Client: 200 OK<br/>Body: { accessJwt, expiresIn: 900 }<br/>Cookie: refresh_jwt=<token>
        end
    end

    %% ═══════════════════════════════════════
    %% TOKEN REFRESH FLOW
    %% ═══════════════════════════════════════
    rect rgb(255, 245, 220)
        Note over Client, DB: 🔄 Token Refresh — GET /api/v1/auth/access-jwt

        Client ->> Ctrl: GET /api/v1/auth/access-jwt<br/>Cookie: refresh_jwt=<token>
        Ctrl ->> JwtSvc: extractRefreshTk(request)
        Note right of JwtSvc: Read "refresh_jwt" from cookies

        alt Refresh token missing or empty
            JwtSvc -->> Ctrl: null
            Ctrl -->> Client: 401 Unauthorized<br/>"The refresh token is missing"
        else Refresh token present
            JwtSvc -->> Ctrl: Refresh JWT String
            Ctrl ->> JwtSvc: validateTk(refreshTk)

            Note over JwtSvc, UDS: Parse JWT → extract username
            JwtSvc ->> UDS: loadUserByUsername(username)
            UDS ->> DB: findByUsername(username)
            DB -->> UDS: User Entity
            UDS -->> JwtSvc: CustomUserDetails ✅
            JwtSvc -->> Ctrl: UserDetails

            Ctrl ->> JwtSvc: createAccessTk(username, ACCESS)
            JwtSvc -->> Ctrl: New Access JWT (15 min)
            Note right of Ctrl: No new refresh cookie issued

            Ctrl -->> Client: 200 OK<br/>Body: { accessJwt, expiresIn: 900 }
        end
    end

    %% ═══════════════════════════════════════
    %% SUBSEQUENT AUTHENTICATED REQUESTS
    %% ═══════════════════════════════════════
    rect rgb(245, 230, 245)
        Note over Client, DB: 🛡️ Subsequent Requests — JwtAuthenticationFilter

        Client ->> Client: Store accessJwt in memory/localStorage
        Client ->> Ctrl: Any API Request<br/>Header: Authorization: Bearer <accessJwt>

        Note over Ctrl, JwtSvc: JwtAuthenticationFilter (OncePerRequestFilter)
        Ctrl ->> JwtSvc: extractAccesTk(request)
        Note right of JwtSvc: Parse "Authorization: Bearer ..." header

        alt No token in header
            Note over Ctrl: No authentication set → proceed as anonymous
        else Token present
            JwtSvc -->> Ctrl: Access JWT String
            Ctrl ->> JwtSvc: validateTk(accessTk)
            JwtSvc ->> UDS: loadUserByUsername(username)
            UDS ->> DB: findByUsername(username)
            DB -->> UDS: User Entity
            UDS -->> JwtSvc: CustomUserDetails
            JwtSvc -->> Ctrl: UserDetails ✅

            Note over Ctrl: Set SecurityContext:<br/>UsernamePasswordAuthenticationToken<br/>+ request.setAttribute("userId", UUID)
        end

        Ctrl ->> DB: Proceed to downstream controller<br/>(Authenticated context available)
    end
```

#### API Endpoints

| Method | Endpoint                   | Description                              | Auth Required |
|--------|----------------------------|------------------------------------------|---------------|
| POST   | `/api/v1/auth/sign-up`     | Register a new account                   | No            |
| POST   | `/api/v1/auth/sign-in`     | Sign in with username & key              | No            |
| GET    | `/api/v1/auth/access-jwt`  | Get a new access token via refresh cookie| Refresh Cookie|

#### Token Lifecycle

```
Sign-Up / Sign-In
       │
       ├──► Access JWT  (body)   → expires in 15 minutes
       └──► Refresh JWT (cookie) → expires in 30 days
                │
                ▼
        GET /api/v1/auth/access-jwt
                │
                └──► New Access JWT (body) → another 15 minutes
```

## Project structure

```
chatex/
├── frontend/            Next.js app
├── backend/             Spring Boot app (+ Dockerfile)
├── scripts/             Demo data seeder
├── docker-compose.yml   Postgres for local development
└── render.yaml          Backend deployment blueprint
```

---

Built by [Umejr Dzinovic](https://github.com/Umex10) while learning Spring Boot and Docker.
