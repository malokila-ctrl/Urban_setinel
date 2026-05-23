/**
 * API - Centralized exports
 * All API endpoints and types
 */

// Client
export { api, get, post, patch, del } from './client';
export type { ApiResponse } from './client';

// Auth
export {
  register,
  login,
  getCurrentUser,
  logout,
  type User,
  type AuthResponse,
  type LoginPayload,
  type RegisterPayload,
} from './auth';

// Incidents
export {
  listIncidents,
  getIncident,
  createIncident,
  updateIncident,
  deleteIncident,
  getIncidentStats,
  type Incident,
  type IncidentStats,
  type ListIncidentsParams,
  type CreateIncidentPayload,
  type UpdateIncidentPayload,
} from './incidents';

// Users
export {
  listUsers,
  updateUserRole,
  deleteUser,
  type UserRole,
  type UpdateUserRolePayload,
} from './users';
