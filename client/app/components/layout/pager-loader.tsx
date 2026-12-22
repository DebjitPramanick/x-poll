import { Spinner } from '../ui';

export const PageLoader = () => {
  return (
    <div className="flex h-[calc(100dvh-36px-var(--header-height))] items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
};
