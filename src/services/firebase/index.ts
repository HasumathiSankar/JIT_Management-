/**
 * Future Firebase Integration Boundary
 *
 * This prototype intentionally operates on localStorage without connecting to
 * Firebase or any external cloud service. When migrating to production:
 *
 * 1. Configure Firebase Auth, Cloud Firestore, and Firebase Storage in your
 *    secure deployment environment.
 * 2. Implement the three adapter interfaces below using the official SDKs.
 * 3. Enforce role-based access control and hostel data isolation through
 *    trusted backend logic and Firestore Security Rules.
 */

export interface FirebaseAuthAdapter {
  signInWithUsernamePassword(username: string, password: string): Promise<never>;
  signOut(): Promise<void>;
  getCurrentUserToken(): Promise<string | null>;
}

export interface FirestoreAdapter<T extends { id: string }> {
  list(collectionPath: string): Promise<T[]>;
  get(collectionPath: string, id: string): Promise<T | null>;
  set(collectionPath: string, item: T): Promise<void>;
  delete(collectionPath: string, id: string): Promise<void>;
}

export interface FirebaseStorageAdapter {
  uploadComplaintAttachment(complaintId: string, file: File): Promise<string>;
  deleteAttachment(path: string): Promise<void>;
}

export const FIREBASE_MIGRATION_NOTES = {
  auth: 'Replace authService local credential matching with Firebase Authentication custom claims.',
  firestore: 'Replace createLocalStorageRepository instances with FirestoreAdapter collections.',
  storage: 'Replace base64 imageDataUrl persistence with Firebase Storage signed URLs.',
  rules: 'Enforce strict department and student-ownership rules server-side in Firestore Security Rules.',
} as const;
