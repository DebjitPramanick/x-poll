import { Spinner } from '../ui';

export const PageLoader = () => {
  return (
    <div className="flex h-[calc(100dvh-var(--header-height)-36px)] items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
};
