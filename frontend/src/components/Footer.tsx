export default function Footer() {
  const year = new Date().getFullYear();
  const hostname = typeof window !== 'undefined' ? encodeURIComponent(window.location.hostname) : 'unknown-app';
  const utmUrl = `https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${hostname}`;

  return (
    <footer className="border-t border-border/60 bg-card mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground font-body">
        <p>© {year} SnapShare. All rights reserved.</p>
        <p className="flex items-center gap-1.5">
          Built with{' '}
          <span className="text-amber" aria-label="love">♥</span>
          {' '}using{' '}
          <a
            href={utmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-dark hover:text-amber font-medium transition-colors underline underline-offset-2"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}
