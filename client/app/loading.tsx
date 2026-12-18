import { Spinner } from '@/components/ui';

const LoadingPage = () => {
  return (
    <div className="flex h-[calc(100dvh-var(--header-height)-36px)] items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
};

export default LoadingPage;
