import * as React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './button';

interface Props {
  children: React.ReactNode;
  label?: string;
}
interface State {
  error: Error | null;
}

/**
 * Catches render errors in a subtree so one broken page never blanks the
 * whole application. The user can retry without a full reload.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Do not log seller data — only the error message and component stack.
    console.error('[SellerMetric]', error.message, info.componentStack?.slice(0, 300));
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center rounded-card border border-negative-line bg-negative-soft px-6 py-12 text-center">
          <AlertTriangle className="mb-3 h-7 w-7 text-negative" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-ink">This view could not be rendered</h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
            {this.props.label ? `${this.props.label}: ` : ''}Your loaded data is unaffected. Try again, or navigate to another page.
          </p>
          <Button variant="outline" size="sm" className="mt-4 gap-1.5" onClick={() => this.setState({ error: null })}>
            <RotateCcw className="h-3.5 w-3.5" /> Try again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
