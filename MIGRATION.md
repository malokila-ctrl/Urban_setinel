# Backend API Migration Guide

Complete migration from mock data to real backend API integration.

## 🎯 Overview

This migration replaces all mock/localStorage data with real HTTP requests to a Node.js + Express + Prisma backend.

**Backend API**: `http://localhost:3000/api/v1`

## 📁 New Structure

```
src/
├── api/
│   ├── client.ts          ← HTTP client with JWT injection
│   ├── auth.ts            ← Authentication endpoints
│   ├── incidents.ts       ← Incident management endpoints
│   ├── users.ts           ← User management endpoints (admin)
│   └── index.ts           ← Centralized exports
├── stores/
│   ├── auth.ts            ← Auth store (Zustand)
│   └── incidents.ts       ← Incidents store (Zustand)
└── hooks/
    └── useInitializeAuth.ts ← Auto-auth initialization
```

## ✅ What Was Removed

- ❌ Mock user data (`knownUsers`)
- ❌ localStorage seed data
- ❌ Simulated timers (`setTimeout`)
- ❌ Fake authentication
- ❌ Local incident storage
- ❌ Mock incident creation

## ✅ What Was Added

- ✅ Real HTTP client with JWT injection
- ✅ Authentication endpoints (register, login, logout, me)
- ✅ Incident CRUD endpoints
- ✅ Admin user management
- ✅ Automatic token persistence
- ✅ Error handling
- ✅ TypeScript types

## 🚀 Integration Steps

### 1. Initialize Auth in App Component

```typescript
// src/App.tsx or main.tsx
import { useInitializeAuth } from '@/hooks/useInitializeAuth';

export default function App() {
  useInitializeAuth(); // Load user on startup
  
  return (
    // Your app components
  );
}
```

### 2. Update Auth Components

**Register:**
```typescript
import { useAuthStore } from '@/stores/auth';

function RegisterPage() {
  const { register, isLoading, error } = useAuthStore();
  
  const handleSubmit = async (data: RegisterPayload) => {
    try {
      await register(data);
      // Redirect to dashboard
    } catch (err) {
      // Error is in useAuthStore().error
    }
  };
}
```

**Login:**
```typescript
const { login, isLoading, error } = useAuthStore();

const handleSubmit = async (data: LoginPayload) => {
  try {
    await login(data);
    // Redirect to dashboard
  } catch (err) {
    // Handle error
  }
};
```

**Logout:**
```typescript
const { logout } = useAuthStore();

const handleLogout = async () => {
  await logout();
  // Redirect to login
};
```

### 3. Update Incident Components

**List Incidents:**
```typescript
import { useIncidentsStore } from '@/stores/incidents';

function IncidentsList() {
  const { incidents, isLoading, fetchIncidents } = useIncidentsStore();
  
  useEffect(() => {
    fetchIncidents({ status: 'open' }); // with filters
  }, []);
  
  return (
    // Render incidents
  );
}
```

**Create Incident:**
```typescript
const { createIncident, isLoading } = useIncidentsStore();

const handleCreate = async (data: CreateIncidentPayload) => {
  try {
    await createIncident(data);
    // Incident created and added to list
  } catch (err) {
    // Handle error
  }
};
```

**Update Incident:**
```typescript
const { updateIncident } = useIncidentsStore();

const handleUpdate = async (id: string, data: UpdateIncidentPayload) => {
  await updateIncident(id, data);
};
```

**Delete Incident:**
```typescript
const { deleteIncident } = useIncidentsStore();

const handleDelete = async (id: string) => {
  await deleteIncident(id);
};
```

## 🔌 API Endpoints Reference

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user (returns JWT token)
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout

### Incidents
- `GET /incidents` - List incidents (with filters)
- `GET /incidents/:id` - Get single incident
- `POST /incidents` - Create incident
- `PATCH /incidents/:id` - Update incident
- `DELETE /incidents/:id` - Delete incident
- `GET /incidents/stats` - Get statistics

### Users (Admin Only)
- `GET /users` - List all users
- `PATCH /users/:id/role` - Update user role
- `DELETE /users/:id` - Delete user

## 🔑 JWT Token Management

The API client automatically:
1. Injects `Authorization: Bearer <token>` on every request
2. Stores token in `localStorage` after login
3. Retrieves token from `localStorage` on startup
4. Removes token on logout

**No manual token handling needed!**

## 📝 Type Safety

All API responses are fully typed:

```typescript
import {
  User,
  Incident,
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  CreateIncidentPayload,
  UpdateIncidentPayload,
  IncidentStats,
  IncidentsListResponse,
} from '@/api';
```

## 🐛 Error Handling

All API calls return consistent responses:

```typescript
const response = await login({ email: 'user@example.com', password: 'pass' });

if (!response.ok) {
  console.error(response.error); // Error message
} else {
  console.log(response.data);    // Typed data
}
```

## 📊 Filtering Incidents

Supported query parameters:

```typescript
await fetchIncidents({
  type: 'security',           // Filter by type
  status: 'open',             // Filter by status
  priority: 'critical',       // Filter by priority
  q: 'search term',          // Full-text search
  page: 1,                   // Pagination
  limit: 20,                 // Items per page
});
```

## ✨ Component Usage Example

```typescript
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth';
import { useIncidentsStore } from '@/stores/incidents';

export default function Dashboard() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { incidents, isLoading, fetchIncidents } = useIncidentsStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchIncidents({ status: 'open' });
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <div>Please login</div>;
  }

  return (
    <div>
      <h1>Welcome {user?.name}!</h1>
      <button onClick={logout}>Logout</button>

      {isLoading ? (
        <p>Loading incidents...</p>
      ) : (
        <ul>
          {incidents.map((incident) => (
            <li key={incident.id}>{incident.title}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

## 🧪 Testing with Backend

Make sure your backend is running:

```bash
# Backend should be running on port 3000
http://localhost:3000/api/v1

# Test with curl
curl http://localhost:3000/api/v1/incidents \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📚 Additional Resources

- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [JWT Authentication](https://jwt.io/)

## ⚠️ Important Notes

1. **No mock data**: All data comes from the backend
2. **JWT required**: Ensure backend provides valid JWT tokens
3. **CORS**: Configure backend CORS for localhost development
4. **Token expiry**: Implement token refresh if needed
5. **Error handling**: Always handle API errors in components

---

Migration complete! Your frontend is now 100% connected to the backend. 🎉
