import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider, useToast } from './contexts/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ResidencesPage } from './components/ResidencesPage';
import { PropertyDetailPage } from './components/PropertyDetailPage';
import { AuthPage } from './components/AuthPage';
import { DashboardPage } from './components/DashboardPage';
import { PropertyFormPage } from './components/PropertyFormPage';
import { AdvisoryPage } from './components/AdvisoryPage';
import { SHOWCASE_PROPERTIES } from './lib/data';
import {
  fetchApprovedProperties,
  fetchSavedProperties,
  removeSavedProperty,
  savePropertyForBuyer,
} from './lib/repository';
import { parseFriendlyFirebaseError } from './lib/firebase';
import type {
  AppView,
  CollectionName,
  PropertyFilterState,
  PropertyRecord,
  SavedPropertyRecord,
} from './types';

function EstoraApp() {
  const { firebaseUser, authReady } = useAuth();
  const { notify } = useToast();

  const [view, setView] = useState<AppView>('home');
  const [liveProperties, setLiveProperties] = useState<PropertyRecord[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [savedRecords, setSavedRecords] = useState<SavedPropertyRecord[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<PropertyRecord | null>(null);
  const [editingProperty, setEditingProperty] = useState<PropertyRecord | null>(null);

  const [filters, setFilters] = useState<PropertyFilterState>({
    search: '',
    collection: 'All',
    propertyType: 'All',
    minBeds: 0,
    maxPrice: null,
    sortBy: 'featured',
  });

  const loadPortfolio = useCallback(async () => {
    setLoadingProperties(true);
    try {
      const items = await fetchApprovedProperties();
      setLiveProperties(items);
    } catch (error) {
      console.error('Could not load live properties, showing portfolio preview:', error);
      setLiveProperties([]);
    } finally {
      setLoadingProperties(false);
    }
  }, []);

  const loadSaved = useCallback(async () => {
    if (!firebaseUser) {
      setSavedRecords([]);
      return;
    }
    try {
      const list = await fetchSavedProperties(firebaseUser.uid);
      setSavedRecords(list);
    } catch (error) {
      console.error('Could not load saved shortlist:', error);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    if (authReady) {
      void loadSaved();
    }
  }, [authReady, loadSaved]);

  const usingPreviewData = liveProperties.length === 0;
  const visibleProperties = usingPreviewData ? SHOWCASE_PROPERTIES : liveProperties;

  const savedIds = useMemo(
    () => new Set(savedRecords.map((r) => r.propertyId)),
    [savedRecords]
  );

  const navigate = useCallback((nextView: AppView, sectionId?: string) => {
    if (nextView !== 'submit') {
      setEditingProperty(null);
    }
    setView(nextView);

    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSelectProperty = useCallback((property: PropertyRecord) => {
    setSelectedProperty(property);
    setView('property');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectPropertyById = useCallback(
    (propertyId: string) => {
      const found =
        visibleProperties.find((p) => p.id === propertyId) ||
        SHOWCASE_PROPERTIES.find((p) => p.id === propertyId);
      if (found) {
        handleSelectProperty(found);
      } else {
        notify('info', 'Listing unavailable', 'This residence is no longer publicly active.');
      }
    },
    [visibleProperties, handleSelectProperty, notify]
  );

  const handleToggleSave = useCallback(
    async (property: PropertyRecord) => {
      if (!firebaseUser) {
        notify('info', 'Sign in to shortlist', 'Create or sign into a client account to save residences.');
        navigate('auth');
        return;
      }

      if (property.isPreview) {
        notify(
          'info',
          'Portfolio preview residence',
          'Publish the showcase portfolio from the Admin Dashboard to enable persistent shortlists for this residence.'
        );
        return;
      }

      try {
        if (savedIds.has(property.id)) {
          await removeSavedProperty(firebaseUser.uid, property.id);
          setSavedRecords((prev) => prev.filter((r) => r.propertyId !== property.id));
          notify('info', 'Removed from shortlist', property.title);
        } else {
          await savePropertyForBuyer(firebaseUser.uid, property);
          await loadSaved();
          notify('success', 'Saved to shortlist', property.title);
        }
      } catch (error) {
        notify('error', 'Could not update shortlist', parseFriendlyFirebaseError(error));
      }
    },
    [firebaseUser, savedIds, notify, navigate, loadSaved]
  );

  const handleRemoveSaved = useCallback(
    async (propertyId: string) => {
      if (!firebaseUser) return;
      try {
        await removeSavedProperty(firebaseUser.uid, propertyId);
        setSavedRecords((prev) => prev.filter((r) => r.propertyId !== propertyId));
        notify('info', 'Removed from shortlist');
      } catch (error) {
        notify('error', 'Remove failed', parseFriendlyFirebaseError(error));
      }
    },
    [firebaseUser, notify]
  );

  const handleSearchSubmit = useCallback(
    (search: string, collection: CollectionName | 'All' = 'All') => {
      setFilters((prev) => ({ ...prev, search, collection }));
      navigate('residences');
    },
    [navigate]
  );

  const handleEditProperty = useCallback((property: PropertyRecord) => {
    setEditingProperty(property);
    setView('submit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const hideChrome = view === 'auth';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#111315]">
      {!hideChrome && <Navbar currentView={view} onNavigate={navigate} />}

      <main className="flex-1">
        {view === 'home' && (
          <HomePage
            properties={visibleProperties}
            usingPreviewData={usingPreviewData}
            savedIds={savedIds}
            onSelectProperty={handleSelectProperty}
            onToggleSave={handleToggleSave}
            onSearchSubmit={handleSearchSubmit}
            onNavigate={navigate}
          />
        )}

        {view === 'residences' && (
          <ResidencesPage
            properties={visibleProperties}
            usingPreviewData={usingPreviewData}
            isLoading={loadingProperties}
            savedIds={savedIds}
            filters={filters}
            onChangeFilters={setFilters}
            onSelectProperty={handleSelectProperty}
            onToggleSave={handleToggleSave}
          />
        )}

        {view === 'property' && selectedProperty && (
          <PropertyDetailPage
            property={selectedProperty}
            isSaved={savedIds.has(selectedProperty.id)}
            onToggleSave={handleToggleSave}
            onBack={() => navigate('residences')}
            onNavigate={navigate}
          />
        )}

        {view === 'auth' && (
          <AuthPage
            onSuccess={() => navigate('dashboard')}
            onNavigate={navigate}
          />
        )}

        {view === 'dashboard' && (
          <DashboardPage
            allPublicProperties={visibleProperties}
            savedRecords={savedRecords}
            onRemoveSaved={handleRemoveSaved}
            onSelectPropertyById={handleSelectPropertyById}
            onEditProperty={handleEditProperty}
            onNavigate={navigate}
            onPortfolioChanged={loadPortfolio}
          />
        )}

        {view === 'submit' && (
          <PropertyFormPage
            editingProperty={editingProperty}
            onCancel={() => navigate('dashboard')}
            onSaved={async () => {
              await loadPortfolio();
              navigate('dashboard');
            }}
            onNavigate={navigate}
          />
        )}

        {view === 'advisory' && <AdvisoryPage onNavigate={navigate} />}
      </main>

      {!hideChrome && view !== 'dashboard' && <Footer onNavigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <EstoraApp />
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
