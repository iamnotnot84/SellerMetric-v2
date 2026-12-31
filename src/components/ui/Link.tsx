import * as React from 'react';
import { cn } from './utils';

/**
 * Public-site link. The site is a multi-page app (one static HTML entry per
 * route), so links are real anchors — full page loads, correct URLs for SEO,
 * and no client-side router dependency.
 */
export function Link({ className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={cn(className)} {...props} />;
}
