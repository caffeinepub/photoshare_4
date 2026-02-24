import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetCallerUserProfile } from '../hooks/useGetCallerUserProfile';
import { Button } from '@/components/ui/button';
import { Camera, LogIn, LogOut, User } from 'lucide-react';

export default function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';
  const { data: userProfile } = useGetCallerUserProfile();

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: unknown) {
        const err = error as Error;
        if (err?.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur-sm shadow-xs">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo + Brand */}
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-sm">
            <img
              src="/assets/generated/app-logo.dim_128x128.png"
              alt="SnapShare logo"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-xl font-display font-bold text-foreground tracking-tight">
            Snap<span className="text-amber">Share</span>
          </span>
        </div>

        {/* Nav center */}
        <div className="hidden md:flex items-center gap-1">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Camera className="w-4 h-4 text-amber" />
            <span className="font-body">Community Gallery</span>
          </div>
        </div>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {isAuthenticated && userProfile && (
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-7 h-7 rounded-full bg-amber/20 flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-amber-dark" />
              </div>
              <span className="font-body font-medium text-foreground">{userProfile.name}</span>
            </div>
          )}
          <Button
            onClick={handleAuth}
            disabled={isLoggingIn}
            variant={isAuthenticated ? 'outline' : 'default'}
            size="sm"
            className={
              isAuthenticated
                ? 'border-border text-foreground hover:bg-muted font-body'
                : 'bg-amber hover:bg-amber-dark text-warm-950 font-body font-semibold border-0'
            }
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Signing in…
              </span>
            ) : isAuthenticated ? (
              <span className="flex items-center gap-1.5">
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
