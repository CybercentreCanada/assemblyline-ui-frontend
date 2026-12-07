/**
 * @name isUserFeatureFlagAdmin
 * @description Checks if the user is a feature flag admin.
 * @param user - User to check
 * @returns Whether the user is allowed to manage feature flags
 */
export const isUserFeatureFlagAdmin = (user: CustomUser) => {
  return user?.is_admin ?? false;
};
