import React, { Component, ErrorInfo, ReactNode } from "react";
import { useTranslation } from "../../lib/i18n";
import { DangerTriangleBoldIcon, RestartBoldIcon } from "../icons";

export interface ViewErrorBoundaryProps {
  children: ReactNode;
  viewName?: string;
  onReset?: () => void;
}

interface InnerProps extends ViewErrorBoundaryProps {
  t: (key: string, params?: Record<string, string | number>) => string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ViewErrorBoundaryInner extends Component<InnerProps, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `[ViewErrorBoundary] Error in view "${this.props.viewName || "unknown"}":`,
      error,
      errorInfo
    );
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      const { t, viewName } = this.props;
      return (
        <div className="flex h-full w-full items-center justify-center p-6 bg-slate-50 dark:bg-[#1c1c1e] text-slate-900 dark:text-slate-100 select-none">
          <div className="max-w-md w-full rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-white dark:bg-[#25272e] p-6 shadow-xl text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/60 flex items-center justify-center text-sain-orange mb-3">
              <DangerTriangleBoldIcon className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t("errorBoundaryTitle")}
            </h3>

            {viewName && (
              <span className="mt-1 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-neutral-300">
                {viewName}
              </span>
            )}

            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("errorBoundarySubtitle")}
            </p>

            {this.state.error?.message && (
              <div
                className="mt-3 w-full p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700/60 text-left text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate"
                title={this.state.error.message}
              >
                {this.state.error.message}
              </div>
            )}

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={this.handleRetry}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sain-orange text-white text-xs font-semibold shadow-xs hover:bg-sain-orange-hover transition cursor-pointer active:scale-95"
              >
                <RestartBoldIcon className="w-3.5 h-3.5" />
                <span>{t("errorBoundaryRetry")}</span>
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-3.5 py-2 rounded-xl bg-neutral-100 dark:bg-white/10 text-neutral-700 dark:text-neutral-200 text-xs font-medium hover:bg-neutral-200 dark:hover:bg-white/20 transition cursor-pointer"
              >
                {t("retry")}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export const ViewErrorBoundary: React.FC<ViewErrorBoundaryProps> = (props) => {
  const { t } = useTranslation();
  return <ViewErrorBoundaryInner {...props} t={t} />;
};

export default ViewErrorBoundary;
