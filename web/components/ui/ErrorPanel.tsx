import { Button, buttonClass } from './Button';
import { Icon } from './Icon';

/**
 * What went wrong and what to do about it. A client component offers to try again with a button;
 * a server page, with a link that asks for the page again.
 */
export function ErrorPanel({ message, onRetry, retryHref }: { message: string; onRetry?: () => void; retryHref?: string }) {
  return (
    <div role="alert" className="grid justify-items-start gap-2 rounded-panel border border-danger/40 bg-raised p-6 panel-edge">
      <p className="flex items-center gap-2 font-semibold text-danger">
        <Icon name="alert" />
        Something went wrong
      </p>
      <p className="text-muted">{message}</p>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
      {!onRetry && retryHref && (
        <a href={retryHref} className={buttonClass()}>
          Try again
        </a>
      )}
    </div>
  );
}
