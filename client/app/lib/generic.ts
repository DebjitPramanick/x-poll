import { avatarConfig } from '@/constants';

export { cn } from 'cn';

export const getErrorMsg = (
  error: unknown,
  msg: string = 'Something went wrong!',
) => {
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string' &&
    error.message.length > 0
  ) {
    return error.message;
  }

  return msg;
};

export const getUserNameInitials = (username: string = '') => {
  if (!username.trim()) {
    return '';
  }

  return username
    .split(' ')
    .map((str) => str.charAt(0).toUpperCase())
    .join('');
};

export const getAvatarUrl = (uniqueStr: string) => {
  const seed = uniqueStr.split(' ').join('');

  const bgIdx = Math.floor(Math.random() * (avatarConfig.bg.length - 1));
  const eyesIdx = Math.floor(Math.random() * (avatarConfig.eyes.length - 1));
  const mouthIdx = Math.floor(Math.random() * (avatarConfig.mouth.length - 1));
  const textureIdx = Math.floor(
    Math.random() * (avatarConfig.texture.length - 1),
  );

  const bg = avatarConfig.bg[bgIdx];
  const eyes = avatarConfig.eyes[eyesIdx];
  const mouth = avatarConfig.mouth[mouthIdx];
  const texture = avatarConfig.texture[textureIdx];

  return `https://api.dicebear.com/11.x/bottts-neutral/svg?seed=${seed}&backgroundColor=${bg}&textureVariant=${texture}&mouthVariant=${mouth}&eyesVariant=${eyes}`;
};

export const getRandomIntInclusive = (min: number, max: number) => {
  const minCeiled = Math.ceil(min);
  const maxFloored = Math.floor(max);
  return Math.floor(Math.random() * (maxFloored - minCeiled + 1)) + minCeiled;
};

export const randomID = () => {
  return crypto.randomUUID();
};
