import type { SVGProps } from 'react';

export default function ArrowDown(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="10" height="7" viewBox="0 0 10 7" aria-hidden="true" {...props}>
      <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" fillRule="evenodd" />
    </svg>
  );
}
