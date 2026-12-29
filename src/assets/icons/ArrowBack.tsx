import type { SVGProps } from 'react';

export default function ArrowBack(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="7" height="10" viewBox="0 0 7 10" aria-hidden="true" {...props}>
      <path d="M6 9L2 5l4-4" stroke="currentColor" strokeWidth="2" fill="none" fillRule="evenodd" />
    </svg>
  );
}
