import { Link, type LinkProps } from 'react-router';

/** Router link styled as a link inside running text. */
export function InlineLink({ className = '', ...rest }: LinkProps) {
  return <Link {...rest} className={`font-semibold text-accent underline ${className}`.trim()} />;
}
