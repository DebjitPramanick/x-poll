import { avatarConfig } from '@/constants';

export { cn } from 'cn';

type ErrorType = object & { message: string };

export const getErrorMsg = (
  error: ErrorType | string | unknown,
  msg: string = 'Something went wrong!',
) => {
  return (error as ErrorType).message
    ? (error as ErrorType).message
    : typeof error === 'string'
      ? error
      : msg;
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
