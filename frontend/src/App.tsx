import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Header from './components/Header';
import PhotoGallery from './components/PhotoGallery';
import UploadPhoto from './components/UploadPhoto';
import ProfileSetupModal from './components/ProfileSetupModal';
import Footer from './components/Footer';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useGetCallerUserProfile';

function AppContent() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Hero Banner */}
        <div className="relative w-full overflow-hidden" style={{ height: '280px' }}>
          <img
            src="/assets/generated/hero-banner.dim_1400x400.png"
            alt="SnapShare - Share your world"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/60" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-warm-50 drop-shadow-lg mb-3">
              Share Your World
            </h1>
            <p className="text-lg md:text-xl text-warm-100 drop-shadow font-body max-w-xl">
              Upload, discover, and download beautiful photos from our community
            </p>
          </div>
        </div>

        {/* Upload Section */}
        {isAuthenticated && (
          <section className="max-w-4xl mx-auto px-4 py-8">
            <UploadPhoto />
          </section>
        )}

        {/* Gallery Section */}
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <PhotoGallery />
        </section>
      </main>

      <Footer />

      {showProfileSetup && <ProfileSetupModal />}
      <Toaster richColors position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AppContent />
    </ThemeProvider>
  );
}
