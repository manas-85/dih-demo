import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from '@/custom-components/avatar-background-color/avatarBgColor';

/**
 * Hashes a username to a consistent numeric index
 * This ensures the same username always maps to the same color
 * 
 * @param username - The username string to hash
 * @returns A consistent numeric index for the username
 */
export const hashUsername = (username: string): number => {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    const char = username.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

/**
 * Generates avatar background colors for a list of unique usernames
 * Each username will always get the same color based on its hash
 * 
 * @param usernames - Array of unique usernames to generate colors for
 * @returns Array of AvatarBackgroundColor objects with id, color, and lighterColor
 */
export const generateAvatarColorsFromUsernames = (usernames: string[]): AvatarBackgroundColor[] => {
  return usernames.map((username) => {
    const hashIndex = hashUsername(username);
    return {
      id: username, // Use username as id for consistent lookup
      color: getColorByIndex(hashIndex),
      lighterColor: getLighterColorByIndex(hashIndex),
    };
  });
};

/**
 * Gets the avatar color for a specific username
 * 
 * @param username - The username to get the color for
 * @param avatarColors - Array of AvatarBackgroundColor objects (optional, if not provided will generate on the fly)
 * @returns The color string for the username, or '#FFFFFF' as fallback
 */
export const getAvatarColorForUsername = (
  username: string,
  avatarColors?: AvatarBackgroundColor[]
): string => {
  if (avatarColors) {
    return avatarColors.find((color) => color.id === username)?.color || '#FFFFFF';
  }
  // If no avatarColors provided, generate color on the fly
  const hashIndex = hashUsername(username);
  return getColorByIndex(hashIndex);
};

