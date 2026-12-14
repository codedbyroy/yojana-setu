import type { HTMLAttributes } from 'react';

type PageContainerProps = HTMLAttributes<HTMLDivElement>;

export function PageContainer({ className, ...props }: PageContainerProps) {
  return (
    <div
      {...props}
      className={['page-container', 'container', className].filter(Boolean).join(' ')}
    />
  );
}
