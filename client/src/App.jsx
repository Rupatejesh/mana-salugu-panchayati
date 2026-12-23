import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { AuthProvider } from './context/AuthContext';
import { AnthemProvider } from './context/AnthemContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';

const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const PortalPage = lazy(() =>
  import('./pages/PortalPage').then((m) => ({ default: m.PortalPage }))
);

const AboutPage = lazy(() =>
  import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/public/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const DemographicsPage = lazy(() =>
  import('./pages/public/DemographicsPage').then((m) => ({ default: m.DemographicsPage }))
);
const EmergencyPage = lazy(() =>
  import('./pages/public/EmergencyPage').then((m) => ({ default: m.EmergencyPage }))
);
const DataSourcesPage = lazy(() =>
  import('./pages/public/DataSourcesPage').then((m) => ({ default: m.DataSourcesPage }))
);
const LegalInfoPage = lazy(() =>
  import('./pages/public/LegalInfoPage').then((m) => ({ default: m.LegalInfoPage }))
);
const WardsDirectoryPage = lazy(() =>
  import('./pages/public/WardsDirectoryPage').then((m) => ({ default: m.WardsDirectoryPage }))
);
const WardDetailPage = lazy(() =>
  import('./pages/public/WardDetailPage').then((m) => ({ default: m.WardDetailPage }))
);
const WardDashboardPage = lazy(() =>
  import('./pages/WardDashboardPage').then((m) => ({ default: m.WardDashboardPage }))
);
const GrievancesPage = lazy(() =>
  import('./pages/public/GrievancesPage').then((m) => ({ default: m.GrievancesPage }))
);
const RightsCentrePage = lazy(() =>
  import('./pages/public/RightsCentrePage').then((m) => ({ default: m.RightsCentrePage }))
);
const RightsDetailPage = lazy(() =>
  import('./pages/public/RightsDetailPage').then((m) => ({ default: m.RightsDetailPage }))
);
const GramSabhaPage = lazy(() =>
  import('./pages/public/GramSabhaPage').then((m) => ({ default: m.GramSabhaPage }))
);
const SchemesDirectoryPage = lazy(() =>
  import('./pages/public/SchemesDirectoryPage').then((m) => ({ default: m.SchemesDirectoryPage }))
);
const SchemeDetailPage = lazy(() =>
  import('./pages/public/SchemeDetailPage').then((m) => ({ default: m.SchemeDetailPage }))
);
const DevelopmentPage = lazy(() =>
  import('./pages/public/DevelopmentPage').then((m) => ({ default: m.DevelopmentPage }))
);
const DevelopmentDetailPage = lazy(() =>
  import('./pages/public/DevelopmentDetailPage').then((m) => ({ default: m.DevelopmentDetailPage }))
);
const CommunityHubPage = lazy(() =>
  import('./pages/public/CommunityHubPage').then((m) => ({ default: m.CommunityHubPage }))
);
const CommunityDirectoryPage = lazy(() =>
  import('./pages/public/CommunityDirectoryPage').then((m) => ({
    default: m.CommunityDirectoryPage,
  }))
);
const HeritagePage = lazy(() =>
  import('./pages/public/HeritagePage').then((m) => ({ default: m.HeritagePage }))
);
const HeritageDetailPage = lazy(() =>
  import('./pages/public/HeritageDetailPage').then((m) => ({ default: m.HeritageDetailPage }))
);
const FestivalsPage = lazy(() =>
  import('./pages/public/FestivalsPage').then((m) => ({ default: m.FestivalsPage }))
);
const TourismPage = lazy(() =>
  import('./pages/public/TourismPage').then((m) => ({ default: m.TourismPage }))
);
const GalleryPage = lazy(() =>
  import('./pages/public/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const MapPage = lazy(() => import('./pages/public/MapPage').then((m) => ({ default: m.MapPage })));
const AdminConsolePage = lazy(() =>
  import('./pages/AdminConsolePage').then((m) => ({ default: m.AdminConsolePage }))
);
const SearchPage = lazy(() =>
  import('./pages/public/SearchPage').then((m) => ({ default: m.SearchPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const AiAssistantPage = lazy(() =>
  import('./pages/public/AiAssistantPage').then((m) => ({ default: m.AiAssistantPage }))
);
const CommunityMediaPage = lazy(() =>
  import('./pages/public/CommunityMediaPage').then((m) => ({ default: m.CommunityMediaPage }))
);
const ConnectPage = lazy(() =>
  import('./pages/public/ConnectPage').then((m) => ({ default: m.ConnectPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto min-h-[85vh] max-w-7xl px-4 py-16 sm:px-6" aria-busy="true">
      <div className="h-44 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
    </div>
  );
}

const wrapLazy = (element) => <Suspense fallback={<RouteFallback />}>{element}</Suspense>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'wards', element: wrapLazy(<WardsDirectoryPage />) },
      { path: 'wards/:wardNumber', element: wrapLazy(<WardDetailPage />) },
      { path: 'grievances', element: wrapLazy(<GrievancesPage />) },
      { path: 'rights', element: wrapLazy(<RightsCentrePage />) },
      { path: 'rights/:slug', element: wrapLazy(<RightsDetailPage />) },
      { path: 'gram-sabha', element: wrapLazy(<GramSabhaPage />) },
      { path: 'schemes', element: wrapLazy(<SchemesDirectoryPage />) },
      { path: 'schemes/:slug', element: wrapLazy(<SchemeDetailPage />) },
      { path: 'development', element: wrapLazy(<DevelopmentPage initialTab="projects" />) },
      { path: 'development/:slug', element: wrapLazy(<DevelopmentDetailPage />) },
      { path: 'transparency', element: wrapLazy(<DevelopmentPage initialTab="dashboard" />) },
      { path: 'education', element: wrapLazy(<CommunityHubPage domain="education" />) },
      { path: 'youth', element: wrapLazy(<CommunityHubPage domain="youth" />) },
      { path: 'agriculture', element: wrapLazy(<CommunityHubPage domain="agriculture" />) },
      { path: 'livelihoods', element: wrapLazy(<CommunityHubPage domain="livelihoods" />) },
      { path: 'health', element: wrapLazy(<CommunityHubPage domain="health" />) },
      {
        path: 'women-empowerment',
        element: wrapLazy(<CommunityHubPage domain="women_empowerment" />),
      },
      { path: 'child-welfare', element: wrapLazy(<CommunityHubPage domain="child_welfare" />) },
      { path: 'community-resources', element: wrapLazy(<CommunityDirectoryPage />) },
      { path: 'culture', element: wrapLazy(<HeritagePage />) },
      { path: 'heritage', element: wrapLazy(<HeritagePage />) },
      { path: 'heritage/:slug', element: wrapLazy(<HeritageDetailPage />) },
      { path: 'festivals', element: wrapLazy(<FestivalsPage />) },
      { path: 'tourism', element: wrapLazy(<TourismPage />) },
      { path: 'gallery', element: wrapLazy(<GalleryPage />) },
      { path: 'gallery/:slug', element: wrapLazy(<GalleryPage />) },
      { path: 'community-media', element: wrapLazy(<CommunityMediaPage />) },
      { path: 'connect', element: wrapLazy(<ConnectPage />) },
      { path: 'map', element: wrapLazy(<MapPage />) },
      { path: 'search', element: wrapLazy(<SearchPage />) },
      { path: 'ai-assistant', element: wrapLazy(<AiAssistantPage />) },
      {
        path: 'notifications',
        element: <ProtectedRoute>{wrapLazy(<NotificationsPage />)}</ProtectedRoute>,
      },
      { path: 'about', element: wrapLazy(<AboutPage />) },
      { path: 'profile', element: wrapLazy(<ProfilePage />) },
      { path: 'demographics', element: wrapLazy(<DemographicsPage />) },
      { path: 'emergency', element: wrapLazy(<EmergencyPage />) },
      { path: 'data-sources', element: wrapLazy(<DataSourcesPage />) },
      { path: 'privacy', element: wrapLazy(<LegalInfoPage docKey="privacy" />) },
      { path: 'terms', element: wrapLazy(<LegalInfoPage docKey="terms" />) },
      { path: 'accessibility', element: wrapLazy(<LegalInfoPage docKey="accessibility" />) },
      { path: 'disclaimer', element: wrapLazy(<LegalInfoPage docKey="disclaimer" />) },
      { path: 'login', element: wrapLazy(<LoginPage />) },
      { path: 'register', element: wrapLazy(<RegisterPage />) },
      { path: 'forgot-password', element: wrapLazy(<ForgotPasswordPage />) },
      { path: 'reset-password', element: wrapLazy(<ResetPasswordPage />) },
      {
        path: 'portal',
        element: <ProtectedRoute>{wrapLazy(<PortalPage />)}</ProtectedRoute>,
      },
      {
        path: 'ward-admin',
        element: (
          <ProtectedRoute allowedRoles={['ward_representative', 'panchayat_admin', 'super_admin']}>
            {wrapLazy(<WardDashboardPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute
            allowedRoles={[
              'super_admin',
              'panchayat_admin',
              'grievance_officer',
              'content_manager',
              'legal_reviewer',
              'ward_representative',
            ]}
          >
            {wrapLazy(<AdminConsolePage />)}
          </ProtectedRoute>
        ),
      },
      { path: '*', element: wrapLazy(<NotFoundPage />) },
    ],
  },
]);

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AccessibilityProvider>
            <AnthemProvider>
              <RouterProvider router={router} />
            </AnthemProvider>
          </AccessibilityProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
