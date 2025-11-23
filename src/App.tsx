import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { HomePage } from "./components/HomePage";
import { GameDetailsPageNew } from "./components/GameDetailsPageNew";
import { AdminPageComplete } from "./components/AdminPageComplete";
import { UserProfilePageNew } from "./components/UserProfilePageNew";
import { ManagementPageNew } from "./components/ManagementPageNew";
import { CheckoutPageNew } from "./components/CheckoutPageNew";
import { SetupWizard } from "./components/SetupWizard";
import { LandingPage } from "./components/LandingPage";
import { ToastProvider } from "./components/ToastProvider";
import { AuthProvider, useAuth } from "./components/AuthContext";
import { CartProvider } from "./components/CartContext";

export type PageType =
  | "home"
  | "details"
  | "admin"
  | "profile"
  | "management"
  | "checkout";

export default function App() {
  const [currentPage, setCurrentPage] =
    useState<PageType>("home");
  const [pageData, setPageData] = useState<any>(null);
  const [showSetup, setShowSetup] = useState(false);

  // Check if setup is needed on first load
  useEffect(() => {
    const setupComplete = localStorage.getItem(
      "synthx_setup_complete",
    );
    if (!setupComplete) {
      setShowSetup(true);
    }

    // Add console helper for resetting setup
    console.log(
      "%c🎮 SYNTHX - Debug Helper",
      "background: #9146FF; color: white; padding: 5px 10px; border-radius: 3px; font-weight: bold;",
    );
    console.log(
      "%cComandos disponíveis:",
      "font-weight: bold; color: #9146FF;",
    );
    console.log(
      "• window.resetSetup() - Reinicia o wizard de setup",
    );
    console.log(
      "• Ctrl+Shift+S - Atalho de teclado para abrir o wizard",
    );
    console.log(
      "%cCredenciais:",
      "font-weight: bold; color: #9146FF;",
    );
    console.log("• Admin: admin@synthx.com / admin123");

    // Add global reset function
    (window as any).resetSetup = () => {
      console.log(
        "%cReiniciando wizard de setup...",
        "color: #9146FF;",
      );
      localStorage.removeItem("synthx_setup_complete");
      location.reload();
    };

    // Keyboard shortcut: Ctrl+Shift+S to open setup wizard
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "S") {
        e.preventDefault();
        localStorage.removeItem("synthx_setup_complete");
        setShowSetup(true);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () =>
      window.removeEventListener("keydown", handleKeyPress);
  }, []);

  const handleSetupComplete = () => {
    localStorage.setItem("synthx_setup_complete", "true");
    setShowSetup(false);
  };

  const navigateToPage = (page: PageType, data?: any) => {
    setCurrentPage(page);
    setPageData(data || null);
    window.scrollTo(0, 0);
  };

  if (showSetup) {
    return (
      <ToastProvider>
        <SetupWizard onComplete={handleSetupComplete} />
      </ToastProvider>
    );
  }

  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <AppContent
            currentPage={currentPage}
            pageData={pageData}
            navigateToPage={navigateToPage}
          />
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}

// Separate component to access useAuth hook
function AppContent({
  currentPage,
  pageData,
  navigateToPage,
}: {
  currentPage: PageType;
  pageData: any;
  navigateToPage: (page: PageType, data?: any) => void;
}) {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-main-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary-text">Carregando...</p>
        </div>
      </div>
    );
  }

  // Show landing page if not authenticated
  if (!isAuthenticated) {
    return <LandingPage />;
  }

  // Show main app if authenticated
  return (
    <div
      className="min-h-screen bg-main-bg text-main-text"
      role="application"
      aria-label="SYNTHX - Loja de Jogos Digitais"
    >
      <Header onNavigate={navigateToPage} />

      <main role="main" aria-live="polite">
        {currentPage === "home" && (
          <HomePage onNavigate={navigateToPage} />
        )}
        {currentPage === "details" && (
          <GameDetailsPageNew
            gameId={pageData?.gameId}
            onNavigate={navigateToPage}
          />
        )}
        {currentPage === "admin" && (
          <AdminPageComplete
            onNavigate={navigateToPage}
          />
        )}
        {currentPage === "profile" && (
          <UserProfilePageNew
            onNavigate={navigateToPage}
          />
        )}
        {currentPage === "management" && (
          <ManagementPageNew
            onNavigate={navigateToPage}
          />
        )}
        {currentPage === "checkout" && (
          <CheckoutPageNew onNavigate={navigateToPage} />
        )}
      </main>

      <Footer />
    </div>
  );
}