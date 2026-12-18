export { cn } from 'cn';

export const getErrorMsg = (
  error: Error | string | unknown,
  msg: string = 'Something went wrong!',
) => {
  return error instanceof Error
    ? error.message
    : typeof error === 'string'
      ? error
      : msg;
};
