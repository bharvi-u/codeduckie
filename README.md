# CodeDuckie

A full-stack tutorial platform and live code playground built with a responsive HTML/CSS/JS frontend, a **Java Spring Boot** REST API, **MongoDB** persistence, and **JWT authentication**.

## Features

- **Tutorials Library:** Browse, search, and filter tutorials by category.
- **Interactive Reader View:** Chapter-based navigation with copyable code blocks.
- **Live Code Playground:** Split-screen editor with real-time `iframe` preview.
- **Authentication:** User registration and login with **BCrypt** password hashing and **JWT** tokens (`HS256`).
- **Protected CRUD API:** Public `GET` access for reading tutorials; JWT-protected `POST`, `PUT`, and `DELETE` routes.
- **Responsive UI:** Optimized layouts for desktop, tablet, and mobile screens.

## Tech Stack

- **Frontend:** HTML, CSS (`style.css`, `reader.css`, `ide.css`), Vanilla JavaScript (`app.js`)
- **Backend:** Java 17, Spring Boot 4.2.1 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-mongodb`)
- **Security:** `spring-security-crypto` (BCrypt), `jjwt` 0.12.6 (JWT)
- **Database:** MongoDB (`codeduckie` database on `localhost:27017`)

## Project Structure

```text
codeduckie/
├── index.html
├── style.css
├── reader.css
├── ide.css
├── app.js
├── router.js
├── ide.js
└── server-java/
    └── server-java/
        ├── pom.xml
        └── src/main/java/com/codeduckie/server_java/
            ├── ServerJavaApplication.java
            ├── Tutorial.java
            ├── TutorialRepository.java
            ├── TutorialController.java
            ├── User.java
            ├── UserRepository.java
            ├── AuthController.java
            └── JwtService.java