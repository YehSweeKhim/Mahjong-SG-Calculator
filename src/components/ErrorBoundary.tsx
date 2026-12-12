import { Component, type ReactNode } from 'react';
import { CrashScreen } from './CrashScreen';

interface Props {
  children: ReactNode;
  /** Reloads the page, for when starting over wasn't enough (a spy in tests) */
  onReload?: () => void;
}

/** Catches a crash anywhere below it. Without this React takes the whole page down and leaves it blank. */
export class ErrorBoundary extends Component<Props, { crashed: boolean; restarted: boolean }> {
  state = { crashed: false, restarted: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  /**
   * Starting again builds the app afresh where it is, which goes straight from the crash screen into the app. If it
   * has crashed before since the page loaded, that wasn't enough, so the page is reloaded.
   */
  restart = () => {
    if (!this.state.restarted) return this.setState({ crashed: false, restarted: true });
    (this.props.onReload ?? (() => window.location.reload()))();
  };

  render() {
    if (!this.state.crashed) return this.props.children;
    return <CrashScreen onRestart={this.restart} />;
  }
}
