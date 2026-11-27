import type { IAuthService } from '@/src/services/interfaces';
import { DEMO_USERS } from '@/src/services/local/seedData';
import { readJsonStorage, removeStorageKey, STORAGE_KEYS, writeJsonStorage } from '@/src/services/local/localStorageClient';
import type { UserProfile, UserRole } from '@/src/types/campyx';

export class LocalDemoAuthService implements IAuthService {
  async getCurrentUser(): Promise<UserProfile | null> {
    return readJsonStorage<UserProfile>(STORAGE_KEYS.USER);
  }

  async signInDemoRole(
    role: UserRole,
    customOverrides?: Partial<Pick<UserProfile, 'name' | 'email' | 'primaryBuilding'>>
  ): Promise<UserProfile> {
    const template = DEMO_USERS[role];
    const profile: UserProfile = {
      ...template,
      ...(customOverrides?.name?.trim() ? { name: customOverrides.name.trim() } : {}),
      ...(customOverrides?.email?.trim() ? { email: customOverrides.email.trim() } : {}),
      ...(customOverrides?.primaryBuilding?.trim() ? { primaryBuilding: customOverrides.primaryBuilding.trim() } : {}),
    };
    writeJsonStorage(STORAGE_KEYS.USER, profile);
    return profile;
  }

  async updateProfile(
    updates: Partial<Pick<UserProfile, 'name' | 'primaryBuilding' | 'departmentOrProgram' | 'notificationsEnabled' | 'digestFrequency'>>
  ): Promise<UserProfile> {
    const existing = await this.getCurrentUser();
    if (!existing) {
      throw new Error('No active user session found.');
    }
    const updated: UserProfile = {
      ...existing,
      ...updates,
    };
    writeJsonStorage(STORAGE_KEYS.USER, updated);
    return updated;
  }

  async signOut(): Promise<void> {
    removeStorageKey(STORAGE_KEYS.USER);
  }
}
