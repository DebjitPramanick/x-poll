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
