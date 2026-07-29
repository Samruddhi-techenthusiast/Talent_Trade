# TalentTrade

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen)
![React](https://img.shields.io/badge/React-19-61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-8-blue)
![License](https://img.shields.io/badge/License-MIT-green)

# TalentTrade

**TalentTrade is a skill exchange platform that lets users trade knowledge directly with one another — teach what you know, learn what you don't — through structured trade requests, scheduled meetings, and a review-based trust system.**

---

## 1. Overview

Paid tutoring and course platforms put a price on every skill exchange, which puts them out of reach for a lot of people who'd happily trade knowledge instead of money — a guitarist who wants to learn Python from a developer who wants to learn guitar, for instance. Informal skill-swapping like this already happens, but usually through scattered social posts with no structure: no way to see who's actually compatible, no accountability once an exchange is agreed on, and no record of whether it went well.

TalentTrade is built for that gap. It's aimed at students, self-taught learners, and working professionals who want to grow a skill set without a subscription fee, by turning "I'll teach you X if you teach me Y" into a structured, trackable process:

- Users list what they can **teach** and what they want to **learn**.
- A matching engine scores other users by mutual teach/learn overlap.
- Either side can send a formal **trade request** naming exactly which skill is offered and which is wanted.
- Once accepted, the trade moves through a real lifecycle (accepted → meeting scheduled → completed), and each side rates the other afterward — so reputation on the platform means something.

---

## 2. Features

### User Features

- **Authentication** — registration, login (JWT-based), email verification (with resend), forgot/reset password
- **Profile Management** — edit bio, location, LinkedIn/GitHub links, availability, preferred meeting mode (online/offline), profile photo upload
- **Skill Management** — add/edit/delete skills as either "Teach" or "Learn", with level (Beginner/Intermediate/Advanced), years of experience, and an optional skill image
- **Skill Discovery / Marketplace** — browse and paginate listed skills
- **Matching** — a recommendation feed of other users scored by mutual skill overlap (what they teach that you want to learn, and vice versa)
- **Trade Requests** — send a request naming the skill you're offering and the skill you want, with a message and preferred schedule; accept, reject, cancel, or mark complete; view sent/received/all trades; duplicate requests and self-trading are blocked server-side
- **Meetings** — schedule a session tied to an accepted trade (date, time, duration, mode, meeting link), reschedule, cancel, view upcoming and past meetings
- **Ratings & Reviews** — rate your trade partner after a trade (star rating, comment, separate communication/knowledge sub-scores, would-recommend flag); duplicate ratings for the same trade are blocked
- **Notifications** — in-app notifications for trade and match events, unread count, mark-as-read / mark-all-read
- **Search** — filterable search across skills and users

### Admin Features

- **Admin authentication** — same login flow, distinguished by a `ROLE_ADMIN` account, protected by both route-level and method-level authorization
- **User Management** — search/filter users, block or unblock an account with a recorded reason and audit trail (who blocked it, when); an admin cannot block themselves or another admin
- **Skill Management** — search/filter all listed skills across every user; delete a skill, with a guard that blocks deletion if the skill is still referenced by an existing trade
- **Reports & Reviews** — search/filter reviews platform-wide; remove inappropriate ones
- **Trade Monitoring** — view all trades across the platform, filterable by status or user
- **Analytics Dashboard** — total/active/blocked users, new users in the last 7/30 days, total skills (teach vs. learn breakdown), total trades with a per-status breakdown, total reviews, and platform-wide average rating

---

## 3. System Architecture

```mermaid
graph TD
    A[React SPA<br/>Vite + Tailwind CSS] -->|REST/JSON over HTTPS<br/>JWT in Authorization header| B[Spring Boot Backend<br/>Controller → Service → Repository]
    B -->|Spring Data JPA / Hibernate| C[(MySQL Database)]
    B -->|Image upload| D[Cloudinary<br/>media storage]
    B -->|SMTP| E[Email<br/>verification & reset links]
```

The frontend is a single-page React application that talks to the backend exclusively through versioned REST endpoints under `/api/**`. The backend is a layered Spring Boot application: controllers handle HTTP concerns only, services hold business logic, and repositories handle persistence via Spring Data JPA. Authentication is stateless — the backend issues a signed JWT at login and validates it independently on every subsequent request, so no server-side session state is kept.

---

## 4. Technology Stack

| Category | Technology |
|---|---|
| **Frontend** | React 19, React Router 7, Tailwind CSS, Axios, react-toastify, react-icons, Vite |
| **Backend** | Spring Boot 3.2.5 (Java 17), Spring Web, Spring Data JPA (Hibernate) |
| **Database** | MySQL |
| **Security** | Spring Security, JWT (`jjwt`), BCrypt (strength 12) |
| **File Storage** | Cloudinary (profile & skill images) |
| **Email** | Spring Mail (SMTP) — verification & password reset |
| **API Docs** | springdoc-openapi (Swagger UI) |
| **Build Tools** | Maven (backend), npm (frontend) |
| **Other Tools** | Git, GitHub, Postman |

---

## 5. Backend Architecture

```
Controller Layer   →   handles HTTP requests, validation triggers, response shaping
        ↓
Service Layer      →   interface + Impl, all business rules and orchestration
        ↓
Repository Layer   →   Spring Data JPA interfaces, Specification-based dynamic search
        ↓
MySQL Database
```

- **DTOs** — every endpoint uses dedicated request/response DTOs; entities are never returned directly from a controller.
- **Validation** — request DTOs use `jakarta.validation` annotations (`@NotBlank`, `@Size`, `@Valid` at the controller boundary).
- **Exception Handling** — a single `GlobalExceptionHandler` maps a family of specific exceptions (e.g. `ResourceNotFoundException`, `DuplicateResourceException`, `InvalidTradeException`, `UnauthorizedAccessException`, `SkillInUseException`, `AdminActionNotAllowedException`) to consistent JSON error responses with the correct HTTP status.
- **Security configuration** — centralized in `SecurityConfig`: stateless session policy, BCrypt password encoding, route-level authorization rules per module, and `@EnableMethodSecurity` enabling `@PreAuthorize` checks on individual controller methods.
- **Search** — user and skill search use Spring Data `Specification`s to build dynamic, composable filter queries instead of one rigid query per filter combination.
- **Entity relationships** — see Database Design below.

---

## 6. Authentication & Authorization

**Registration:** `POST /api/auth/register` — password is BCrypt-hashed, every new account is hardcoded to `ROLE_USER` (there is no admin self-registration path), and an email verification token is issued.

**Login:** `POST /api/auth/login` — credentials go through Spring Security's `AuthenticationManager` → `DaoAuthenticationProvider` → a custom `UserDetailsService`, which loads the user fresh from the database on every login (no caching). On success, a JWT is issued.

**JWT contents:** subject = email, plus `userId`, `fullName`, and a `roles` claim derived from the user's current authorities at the moment of generation.

**Per-request validation:** a `JwtAuthenticationFilter` runs on every request — it validates the token's signature and expiry, then re-loads the user from the database (not from the token) to build the request's `Authentication`/authorities. This means a role change (e.g. being blocked, or promoted to admin) takes effect on the user's very next request, without needing to log out and back in.

**Authorization (RBAC):** enforced in two layers —
1. Route-level rules in `SecurityConfig` (e.g. `/api/admin/**` requires `ROLE_ADMIN`, most other `/api/**` routes require any authenticated user).
2. Method-level `@PreAuthorize` annotations on individual controller methods (used throughout the admin controller as a second, independent check).

```
Client                     Backend
  |--- POST /auth/login --->|
  |                         |-- authenticate via DaoAuthenticationProvider
  |                         |-- load user fresh from MySQL
  |<-- JWT + user info -----|
  |                         |
  |--- GET /api/... ------->|
  |    Authorization:       |-- validate JWT signature/expiry
  |    Bearer <token>       |-- reload user from MySQL, rebuild authorities
  |                         |-- SecurityConfig rule + @PreAuthorize check
  |<-- 200 / 401 / 403 -----|
```

---

## 7. Database Design

**User**
`id, fullName, email, password, role, enabled, blockedReason, blockedAt, blockedByAdminId, emailVerified, bio, location, profileImageUrl, profileImagePublicId, linkedinUrl, githubUrl, availability, preferredMode, createdAt, updatedAt`

**Skill** *(many-to-one → User)*
`id, name, category, description, level, experienceInYears, skillType (TEACH/LEARN), imageUrl, imagePublicId, createdAt, updatedAt`

**TradeRequest** *(many-to-one → User ×2 as sender/receiver, many-to-one → Skill ×2 as offered/requested)*
`id, sender, receiver, offeredSkill, requestedSkill, message, preferredSchedule, status (PENDING/ACCEPTED/REJECTED/COMPLETED/CANCELLED), createdAt, updatedAt`

**Rating** *(many-to-one → User ×2 as rater/rated, many-to-one → TradeRequest)*
`id, raterUser, ratedUser, trade, stars, comment, communication, knowledge, wouldRecommend, createdAt`

**Meeting** *(many-to-one → TradeRequest, many-to-one → User ×2 as host/participant)*
`id, tradeRequest, host, participant, title, description, meetingDate, startTime, durationMinutes, endTime, googleMeetLink, topic, status (SCHEDULED/ONGOING/COMPLETED/CANCELLED/RESCHEDULED), createdAt, updatedAt`

**Notification** *(many-to-one → User as recipient)*
`id, recipientUser, title, message, notificationType, isRead, createdAt`

Relationships in short: a `User` owns many `Skill`s; a `TradeRequest` links two users and two of their skills; a completed trade can produce one `Meeting` and, afterward, `Rating`s from each side; platform events generate `Notification`s for the relevant user.

---

## 8. API Documentation

Interactive documentation is available at `/swagger-ui.html` once the backend is running (springdoc-openapi). Summary of implemented endpoints:

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Log in, receive a JWT | Public |
| POST | `/api/auth/verify-email` | Verify email with a token | Public |
| POST | `/api/auth/resend-verification` | Resend the verification email | Public |
| POST | `/api/auth/forgot-password` | Request a password reset | Public |
| POST | `/api/auth/reset-password` | Reset password with a token | Public |
| GET | `/api/users/me` | Get the current user's profile | Authenticated |
| PUT | `/api/users/me` | Update the current user's profile | Authenticated |
| GET | `/api/users/{id}` | Get another user's public profile | Authenticated |
| POST | `/api/users/me/photo` | Upload a profile photo | Authenticated |
| POST | `/api/skills` | Create a skill | Authenticated |
| GET | `/api/skills/me` | List the current user's skills | Authenticated |
| PUT | `/api/skills/{id}` | Update a skill | Authenticated |
| DELETE | `/api/skills/{id}` | Delete a skill | Authenticated |
| POST | `/api/skills/{id}/image` | Upload a skill image | Authenticated |
| GET | `/api/match/recommendations` | Get matched user recommendations | Authenticated |
| POST | `/api/trades` | Send a trade request | Authenticated |
| PUT | `/api/trades/{id}/accept` | Accept a trade request | Authenticated |
| PUT | `/api/trades/{id}/reject` | Reject a trade request | Authenticated |
| PUT | `/api/trades/{id}/cancel` | Cancel a trade request | Authenticated |
| PUT | `/api/trades/{id}/complete` | Mark a trade completed | Authenticated |
| GET | `/api/trades/{id}` | Get a trade by id | Authenticated |
| GET | `/api/trades/my` | List all of the current user's trades | Authenticated |
| GET | `/api/trades/sent` | List trades the current user sent | Authenticated |
| GET | `/api/trades/received` | List trades the current user received | Authenticated |
| POST | `/api/meetings` | Schedule a meeting | Authenticated |
| GET | `/api/meetings/upcoming` | List upcoming meetings | Authenticated |
| GET | `/api/meetings/history` | List past meetings | Authenticated |
| GET | `/api/meetings/trade/{tradeId}` | Get the meeting for a trade | Authenticated |
| GET | `/api/meetings/{id}` | Get a meeting by id | Authenticated |
| PUT | `/api/meetings/{id}/reschedule` | Reschedule a meeting | Authenticated |
| PUT | `/api/meetings/{id}/cancel` | Cancel a meeting | Authenticated |
| POST | `/api/ratings` | Submit a rating for a completed trade | Authenticated |
| GET | `/api/ratings/user/{userId}` | List ratings received by a user | Authenticated |
| GET | `/api/ratings/average/{userId}` | Get a user's average rating | Authenticated |
| GET | `/api/ratings/trade/{tradeId}/has-rated` | Check if the current user already rated this trade | Authenticated |
| GET | `/api/notifications` | List notifications | Authenticated |
| GET | `/api/notifications/unread` | List unread notifications | Authenticated |
| PUT | `/api/notifications/{id}/read` | Mark one notification read | Authenticated |
| PUT | `/api/notifications/read-all` | Mark all notifications read | Authenticated |
| GET | `/api/search/skills` | Search/filter skills | Authenticated |
| GET | `/api/search/users` | Search/filter users | Authenticated |
| GET | `/api/admin/users` | Search/list users | Admin only |
| PUT | `/api/admin/users/{id}/block` | Block a user | Admin only |
| PUT | `/api/admin/users/{id}/unblock` | Unblock a user | Admin only |
| GET | `/api/admin/skills` | Search/list all skills | Admin only |
| DELETE | `/api/admin/skills/{id}` | Delete a skill | Admin only |
| GET | `/api/admin/reviews` | Search/list reviews | Admin only |
| DELETE | `/api/admin/reviews/{id}` | Delete a review | Admin only |
| GET | `/api/admin/trades` | Monitor all trades | Admin only |
| GET | `/api/admin/analytics` | Platform analytics | Admin only |

---

## 9. Installation and Setup

### Backend

**Requirements:** Java 17, Maven, MySQL 8+

```bash
git clone <repository-url>
cd Talent_Trade/backend
# create a MySQL database named talent_trade
mvn clean install
mvn spring-boot:run
```

The API starts on `http://localhost:8080`.

### Frontend

**Requirements:** Node.js, npm

```bash
cd Talent_Trade/frontend
npm install
npm run dev
```

The app starts on `http://localhost:5173`.

---

## 10. Environment Configuration

The backend reads secrets from environment variables (see `backend/src/main/resources/application.properties`). Create a `.env` file or export these in your shell — **never commit real values**:

```env
# Database
DB_USERNAME=
DB_PASSWORD=

# Cloudinary (image uploads)
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Email (SMTP — e.g. Gmail with an App Password)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM=noreply@talenttrade.com

# Frontend base URL, used to build links inside emails
FRONTEND_BASE_URL=http://localhost:5173
```

Frontend (`frontend/.env`):

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

>

---


---

## 11. Future Enhancements

- Real-time chat between matched trade partners
- Containerized deployment (Docker) and a CI/CD pipeline
- Refresh tokens / shorter-lived access tokens
- Rate limiting on authentication endpoints
- Richer analytics visualizations (charts/trends over time)
- Automated test coverage beyond the current unit tests
- Calendar sync for scheduled meetings

---

## 12. Challenges & Learnings

Building the authentication layer around stateless JWTs required being deliberate about where authority checks actually happen: rather than trusting claims embedded in the token, the backend re-derives a user's roles from the database on every request, so account changes (like an admin blocking a user) take effect immediately instead of waiting for token expiry. Getting the trade-request domain model right took a few iterations — modeling a trade as linking two users *and* two specific skills (not just "a request between two people") was necessary to make the offer/ask explicit and to let the matching engine reason about compatibility. Designing the admin module reinforced the value of defense-in-depth: route-level rules, method-level `@PreAuthorize` checks, and service-layer guards (like preventing deletion of a skill still tied to an active trade) each catch a different class of mistake. Building the dynamic search behind Skill/User discovery with Spring Data `Specification`s, instead of one query method per filter combination, was a good exercise in keeping the repository layer maintainable as filters grew.

---

## 14. Deployment

The project is currently configured for local development only (see Installation and Setup above); it has not yet been deployed to a public host, and no containerization or CI/CD configuration is included in the repository yet.

---

## 15. Developer Information

**Developer:** Samruddhi Patil
**GitHub:** [https://github.com/Samruddhi-techenthusiast/Talent_Trade]