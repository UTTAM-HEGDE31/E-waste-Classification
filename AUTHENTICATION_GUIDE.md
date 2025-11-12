# Authentication & Authorization Guide

## Overview
The app now requires users to sign in before accessing protected features.

## Route Protection

### Public Routes (No authentication required):
- `/` - Home page
- `/auth` - Sign in/Sign up page
- `/guidelines` - E-waste guidelines
- `/contact` - Contact page

### Protected Routes (Authentication required):
- `/pickup` - Schedule pickup
- `/dashboard` - User dashboard
- `/feedback` - Submit feedback
- `/chat` - Chat feature
- `/firebase-debug` - Debug page

### Admin Only Routes:
- `/admin` - Admin dashboard (requires role: 'admin')

### Supervisor Routes:
- `/supervisor` - Supervisor dashboard (requires role: 'admin' or 'supervisor')

## User Roles

1. **user** - Regular user (default)
2. **recycler** - Recycler role
3. **supervisor** - Can access supervisor dashboard for manual review
4. **admin** - Full access to all features

## How It Works

1. **Unauthenticated users** trying to access protected routes are redirected to `/auth`
2. **Authenticated users** without proper role are redirected to `/dashboard`
3. **Loading state** is shown while checking authentication status
4. **Real-time authentication** - Firebase auth state is monitored continuously

## Testing

1. Try accessing `/dashboard` without signing in → Redirected to `/auth`
2. Sign in as regular user → Can access dashboard, pickup, etc.
3. Try accessing `/admin` as regular user → Redirected to `/dashboard`
4. Sign in as admin → Can access all routes including `/admin` and `/supervisor`

## Implementation Details

- **ProtectedRoute component** wraps protected routes
- **useAuth hook** provides authentication state and loading status
- **Role-based access control** using `allowedRoles` prop
- **Automatic redirects** for unauthorized access
