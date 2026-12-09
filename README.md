# Mini Blog – Full-Stack Blogging Platform

A modern, full-stack blogging platform built with **Next.js, MongoDB, and Bootstrap 5**. Mini Blog provides a role-based environment where readers can explore blogs, interact through likes and comments, and publishers can manage their content through a dedicated dashboard.

The application includes secure authentication, role-based access control, blog management, and real-time notifications using Socket.IO.

---

## Features

### Authentication & Authorization
- User registration and login.
- Two registration roles: Reader and Publisher.
- JWT-based authentication.
- Secure HTTP-only authentication cookies.
- Password hashing using bcrypt.
- Role-based access control.
- Protected routes and API endpoints.

### Reader Features
- Browse published blogs without registration.
- View individual blog posts.
- Like and unlike blogs.
- Add comments to blog posts.
- Access Home, About, Blogs, and Contact pages.

### Publisher Features
- Dedicated publisher dashboard.
- Create and publish blog posts.
- Save blogs as drafts.
- Edit and delete personal blogs.
- View published and draft blogs.
- Monitor blog engagement.
- View likes and comments.
- Receive real-time notifications.
- Manage notification status.
- Update profile information.

### Real-Time Notifications
- Socket.IO integration.
- Instant notifications when readers like or comment on blogs.
- Notification history.
- Unread notification counter.
- Mark individual notifications as read.
- Mark all notifications as read.
- Delete notifications.

### User Interface
- Modern and responsive design.
- Black, gold, and white color theme.
- Bootstrap 5 components.
- Responsive publisher dashboard.
- User-friendly loading, error, and empty states.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React.js | User interface |
| JavaScript | Application development |
| MongoDB | NoSQL database |
| Mongoose | Database modeling and queries |
| Bootstrap 5 | Responsive UI styling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Socket.IO | Real-time communication |
| React Icons | UI icons |
| Node.js | JavaScript runtime |

---

## User Roles & Permissions

The application supports two registered user roles and public visitors.

| Feature | Visitor | Reader | Publisher |
|---|:---:|:---:|:---:|
| View published blogs | Yes | Yes | No |
| View single blog | Yes | Yes | No |
| Like blogs | No | Yes | No |
| Comment on blogs | No | Yes | No |
| Access publisher dashboard | No | No | Yes |
| Create blogs | No | No | Yes |
| Edit own blogs | No | No | Yes |
| Delete own blogs | No | No | Yes |
| View blog engagement | No | No | Yes |
| Receive notifications | No | No | Yes |
| Access Contact page | Yes | Yes | Yes |

**Note:** Publishers can register directly without requiring administrator approval. Backend APIs independently validate authentication, permissions, and blog ownership.

---

## Project Structure

The project follows the Next.js App Router structure.

```text
mini-blog/
│
├── app/
│   ├── (userSide)/
│   │   ├── about/
│   │   ├── blogs/
│   │   ├── contact/
│   │   └── ...
│   │
│   ├── (publisherSide)/
│   │   └── dashboard/
│   │       ├── blogs/
│   │       ├── create/
│   │       ├── notifications/
│   │       └── ...
│   │
│   ├── api/
│   │   ├── auth/
│   │   ├── blogs/
│   │   ├── notifications/
│   │   └── profile/
│   │
│   ├── login/
│   ├── register/
│   ├── layout.js
│   └── page.js
│
├── components/
│
├── lib/
│   ├── auth.js
│   └── db.js
│
├── models/
│   ├── userModel.js
│   ├── blogModel.js
│   ├── commentModel.js
│   ├── likeModel.js
│   └── notificationModel.js
│
├── public/
│
├── proxy.js
├── socket-server.js
├── next.config.js
├── package.json
└── README.md
```

*The structure above highlights the main application areas; additional files and folders may exist.*

---

## Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/HadiaShahid0/mini-blog.git
```

### 2. Navigate to the Project Directory

```bash
cd mini-blog
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add the following environment variables:

```env
# MongoDB Connection
MONGODB_URI=your_mongodb_connection_string

# JWT Authentication
JWT_SECRET=your_jwt_secret

# Socket.IO Internal Authentication
SOCKET_INTERNAL_SECRET=your_socket_internal_secret
```

Replace the placeholder values with your actual credentials.

**Important:**
- Never commit `.env.local` to GitHub.
- Use strong, unique secret values.
- Keep authentication and internal Socket.IO secrets on the server.
- Do not expose private environment variables to client-side code.

### 5. Start the Next.js Development Server

Open your first terminal:

```bash
npm run dev
```

### 6. Start the Socket.IO Server

Open a second terminal in the project directory:

```bash
npm run socket
```

The application uses two local servers:

| Server | URL | Purpose |
|---|---|---|
| Next.js | http://localhost:3000 | Frontend and API routes |
| Socket.IO | http://localhost:4001 | Real-time notifications |

Open the application in your browser:

```text
http://localhost:3000
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run socket` | Start the Socket.IO server |
| `npm run build` | Build the application for production |
| `npm start` | Start the production Next.js server |

---

## Application Workflow

### Reader Workflow

1. Visit the website.
2. Browse available published blogs.
3. Register or log in as a Reader.
4. Like or unlike blog posts.
5. Add comments to blog posts.

### Publisher Workflow

1. Register or log in as a Publisher.
2. Access the publisher dashboard.
3. Create and publish blog posts or save them as drafts.
4. Edit or delete personal blog posts.
5. Monitor likes and comments.
6. Receive real-time notifications.
7. Manage notifications and profile information.

---

## Security Implementation

The application incorporates several security mechanisms:

- JWT-based authentication.
- HTTP-only cookies for authentication tokens.
- bcrypt password hashing.
- Role-based authorization.
- Protected frontend routes.
- Backend API authorization.
- Blog ownership verification.
- Server-side environment variable management.

---

## Future Improvements

Potential enhancements include:

- Blog search and advanced filtering.
- Blog categories and tags.
- Image uploads for blog posts.
- Pagination and sorting.
- Rich text editor.
- Improved notification management.
- Enhanced API and application security.
- Production deployment with HTTPS and WSS.

---

## Learning Objectives

This project provides practical experience with:

- Next.js App Router.
- Server Components and Client Components.
- Dynamic routing and route groups.
- Next.js Route Handlers.
- MongoDB and Mongoose.
- Authentication and authorization.
- Role-based access control (RBAC).
- CRUD operations.
- JWT and HTTP-only cookies.
- Real-time communication with Socket.IO.
- Frontend and backend integration.

---

## Author

**Hadia Shahid**