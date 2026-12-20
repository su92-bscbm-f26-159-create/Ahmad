import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  Check,
  Database,
  Edit3,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Star,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateLabel,
  toUsdEquivalent,
} from '../lib/data';
import {
  adminUpdatePropertyModeration,
  adminUpdateUserRole,
  deleteInquiry,
  deletePropertyListing,
  fetchAllInquiriesAdmin,
  fetchAllPropertiesAdmin,
  fetchAllUsersAdmin,
  fetchBuyerInquiries,
  fetchSellerInquiries,
  fetchSellerProperties,
  markPropertySold,
  seedShowcasePortfolio,
  updateInquiryStatus,
} from '../lib/repository';
import { parseFriendlyFirebaseError } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type {
  AppView,
  InquiryRecord,
  InquiryStatus,
  PropertyRecord,
  SavedPropertyRecord,
  UserProfile,
  UserRole,
} from '../types';
import { ConfirmDialog } from './ConfirmDialog';
import { SafeImage } from './SafeImage';

interface DashboardPageProps {
  allPublicProperties: PropertyRecord[];
  savedRecords: SavedPropertyRecord[];
  onRemoveSaved: (propertyId: string) => void;
  onSelectPropertyById: (propertyId: string) => void;
  onEditProperty: (property: PropertyRecord) => void;
  onNavigate: (view: AppView) => void;
  onPortfolioChanged: () => void;
}

type DashTab =
  | 'overview'
  | 'saved'
  | 'listings'
  | 'moderation'
  | 'inquiries'
  | 'users'
  | 'profile';

const CHART_PALETTE = ['#111315', '#8C7355', '#4B5563', '#A8A29E', '#334155', '#6E583E'];

export function DashboardPage({
  allPublicProperties,
  savedRecords,
  onRemoveSaved,
  onSelectPropertyById,
  onEditProperty,
  onNavigate,
  onPortfolioChanged,
}: DashboardPageProps) {
  const { firebaseUser, profile, isAdmin, signOut, updateProfileDetails } = useAuth();
  const { notify } = useToast();

  const role: UserRole = isAdmin ? 'admin' : profile?.role || 'buyer';
  const [activeTab, setActiveTab] = useState<DashTab>('overview');
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [managedProperties, setManagedProperties] = useState<PropertyRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  // Inline note states
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Profile form state
  const [profileName, setProfileName] = useState(profile?.fullName ?? '');
  const [profilePhone, setProfilePhone] = useState(profile?.phone ?? '');
  const [profileCompany, setProfileCompany] = useState(profile?.company ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Confirm Dialog state
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    action: () => Promise<void>;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    setProfileName(profile?.fullName ?? '');
    setProfilePhone(profile?.phone ?? '');
    setProfileCompany(profile?.company ?? '');
  }, [profile]);

  const loadDashboardData = useCallback(async () => {
    if (!firebaseUser || !profile) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (role === 'admin') {
        const [propsList, inqList, usrList] = await Promise.all([
          fetchAllPropertiesAdmin(),
          fetchAllInquiriesAdmin(),
          fetchAllUsersAdmin(),
        ]);
        setManagedProperties(propsList);
        setInquiries(inqList);
        setUsers(usrList);
      } else if (role === 'seller') {
        const [propsList, inqList] = await Promise.all([
          fetchSellerProperties(firebaseUser.uid),
          fetchSellerInquiries(firebaseUser.uid),
        ]);
        setManagedProperties(propsList);
        setInquiries(inqList);
      } else {
        const inqList = await fetchBuyerInquiries(firebaseUser.uid);
        setInquiries(inqList);
      }
    } catch (error) {
      notify('error', 'Failed to load dashboard', parseFriendlyFirebaseError(error));
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, profile, role, notify]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  // Real computed metrics & chart series
  const chartPortfolioData = useMemo(() => {
    const source = role === 'buyer' ? allPublicProperties : managedProperties;
    const grouped = new Map<string, { collection: string; valueUsdM: number; count: number }>();
    for (const p of source) {
      const current = grouped.get(p.collection) || { collection: p.collection, valueUsdM: 0, count: 0 };
      current.valueUsdM += toUsdEquivalent(p.price, p.currency) / 1_000_000;
      current.count += 1;
      grouped.set(p.collection, current);
    }
    return Array.from(grouped.values()).map((item) => ({
      ...item,
      valueUsdM: Number(item.valueUsdM.toFixed(1)),
    }));
  }, [role, allPublicProperties, managedProperties]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      approved: 0,
      pending: 0,
      rejected: 0,
      sold: 0,
    };
    for (const p of managedProperties) {
      counts[p.status] = (counts[p.status] || 0) + 1;
    }
    return [
      { name: 'Approved', value: counts.approved },
      { name: 'Pending', value: counts.pending },
      { name: 'Sold', value: counts.sold },
      { name: 'Rejected', value: counts.rejected },
    ].filter((d) => d.value > 0);
  }, [managedProperties]);

  const totalPortfolioUsd = useMemo(() => {
    const source = role === 'buyer' ? allPublicProperties : managedProperties;
    return source.reduce((acc, p) => acc + toUsdEquivalent(p.price, p.currency), 0);
  }, [role, allPublicProperties, managedProperties]);

  const filteredManagedProps = useMemo(() => {
    if (statusFilter === 'all') return managedProperties;
    return managedProperties.filter((p) => p.status === statusFilter);
  }, [managedProperties, statusFilter]);

  if (!firebaseUser || !profile) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center px-6 pt-28 pb-20">
        <div className="max-w-md w-full bg-white border border-[#E4E4E0] p-10 text-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
            Private Client Portal
          </p>
          <h1 className="font-serif text-3xl text-[#111315] mt-3">
            Sign in to access your dashboard
          </h1>
          <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
            Track shortlisted residences, manage property mandates, respond to private inquiries,
            or oversee brokerage operations.
          </p>
          <button
            onClick={() => onNavigate('auth')}
            className="mt-8 w-full py-3.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
          >
            Sign In or Register
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: DashTab; label: string; icon: typeof LayoutDashboard }[] =
    role === 'admin'
      ? [
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'moderation', label: 'Moderation', icon: Building2 },
          { id: 'inquiries', label: 'Inquiries', icon: Inbox },
          { id: 'users', label: 'Accounts', icon: Users },
          { id: 'saved', label: 'Shortlist', icon: Bookmark },
          { id: 'profile', label: 'Profile', icon: User },
        ]
      : role === 'seller'
        ? [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'listings', label: 'My Listings', icon: Building2 },
            { id: 'inquiries', label: 'Inquiries', icon: Inbox },
            { id: 'saved', label: 'Shortlist', icon: Bookmark },
            { id: 'profile', label: 'Profile', icon: User },
          ]
        : [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'saved', label: 'Shortlist', icon: Bookmark },
            { id: 'inquiries', label: 'My Inquiries', icon: Inbox },
            { id: 'profile', label: 'Profile', icon: User },
          ];

  const handleSeedPortfolio = async () => {
    setSeeding(true);
    try {
      const count = await seedShowcasePortfolio({
        uid: firebaseUser.uid,
        fullName: profile.fullName,
      });
      notify(
        'success',
        'Showcase portfolio published',
        `${count} flagship residences have been persisted to Firestore.`
      );
      await loadDashboardData();
      onPortfolioChanged();
    } catch (error) {
      notify('error', 'Publish failed', parseFriendlyFirebaseError(error));
    } finally {
      setSeeding(false);
    }
  };

  const handleModeration = async (
    propertyId: string,
    status: PropertyRecord['status']
  ) => {
    try {
      await adminUpdatePropertyModeration(propertyId, {
        status,
        adminNote: adminNotes[propertyId],
      });
      notify('success', `Listing ${status}`, 'Moderation status updated.');
      await loadDashboardData();
      onPortfolioChanged();
    } catch (error) {
      notify('error', 'Update failed', parseFriendlyFirebaseError(error));
    }
  };

  const handleToggleFeatured = async (property: PropertyRecord) => {
    try {
      await adminUpdatePropertyModeration(property.id, { featured: !property.featured });
      notify(
        'success',
        property.featured ? 'Removed from featured' : 'Marked as featured',
        property.title
      );
      await loadDashboardData();
      onPortfolioChanged();
    } catch (error) {
      notify('error', 'Update failed', parseFriendlyFirebaseError(error));
    }
  };

  const handleInquiryAction = async (inquiryId: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(inquiryId, status, replyDrafts[inquiryId]);
      notify('success', 'Inquiry updated', `Status changed to ${status}.`);
      await loadDashboardData();
    } catch (error) {
      notify('error', 'Update failed', parseFriendlyFirebaseError(error));
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    setSavingProfile(true);
    try {
      await updateProfileDetails({
        fullName: profileName,
        phone: profilePhone,
        company: profileCompany,
      });
      notify('success', 'Profile saved', 'Your account details have been updated.');
    } catch (error) {
      notify('error', 'Save failed', parseFriendlyFirebaseError(error));
    } finally {
      setSavingProfile(false);
    }
  };

  const executeConfirm = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.action();
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  const openInquiryCount = inquiries.filter((i) => i.status === 'new' || i.status === 'scheduled').length;
  const pendingPropCount = managedProperties.filter((p) => p.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#F8F8F6] pt-20">
      <div className="max-w-[1380px] mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-5rem)]">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#E4E4E0] bg-white px-6 py-8 flex flex-col justify-between">
          <div>
            <div className="pb-6 border-b border-[#E4E4E0]">
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C7355]">
                {role === 'admin'
                  ? 'Executive Admin'
                  : role === 'seller'
                    ? 'Seller Workspace'
                    : 'Buyer Portal'}
              </p>
              <h2 className="font-serif text-2xl text-[#111315] mt-1.5 truncate">
                {profile.fullName}
              </h2>
              <p className="text-xs text-[#5A5E63] truncate mt-0.5">{profile.email}</p>
            </div>

            <nav className="mt-6 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#111315] text-[#F8F8F6] font-medium'
                        : 'text-[#5A5E63] hover:text-[#111315] hover:bg-[#F2F2EE]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:flex flex-col gap-2 pt-8 border-t border-[#E4E4E0]">
            {(role === 'seller' || role === 'admin') && (
              <button
                onClick={() => onNavigate('submit')}
                className="w-full py-2.5 px-4 bg-[#8C7355] hover:bg-[#6E583E] text-[#F8F8F6] text-xs font-medium tracking-[0.08em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Residence
              </button>
            )}
            <button
              onClick={async () => {
                await signOut();
                notify('info', 'Signed out', 'Your session has been closed.');
                onNavigate('home');
              }}
              className="w-full py-2.5 px-4 text-xs font-medium text-[#5A5E63] hover:text-[#111315] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 px-6 md:px-10 py-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E4E4E0]">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#5A5E63]">
                Dashboard / {tabs.find((t) => t.id === activeTab)?.label}
              </p>
              <h1 className="font-serif text-[clamp(1.9rem,3vw,2.6rem)] leading-[1.1] text-[#111315] mt-1.5">
                {activeTab === 'overview'
                  ? role === 'admin'
                    ? 'Brokerage Overview'
                    : role === 'seller'
                      ? 'Seller Portfolio'
                      : 'Private Client Overview'
                  : tabs.find((t) => t.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {role === 'admin' && managedProperties.length === 0 && (
                <button
                  onClick={handleSeedPortfolio}
                  disabled={seeding}
                  className="px-4 py-2.5 bg-[#8C7355] hover:bg-[#6E583E] text-[#F8F8F6] text-xs font-medium tracking-[0.08em] uppercase inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Database className="w-3.5 h-3.5" />
                  {seeding ? 'Publishing...' : 'Publish Showcase Portfolio'}
                </button>
              )}
              {(role === 'seller' || role === 'admin') && (
                <button
                  onClick={() => onNavigate('submit')}
                  className="lg:hidden px-4 py-2.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Submit
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 bg-white border border-[#E4E4E0] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="mt-8 space-y-10">
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <>
                  {/* 4-Column KPI Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px bg-[#E4E4E0] border border-[#E4E4E0]">
                    {role === 'buyer' ? (
                      <>
                        <StatCell label="Shortlisted Residences" value={String(savedRecords.length)} />
                        <StatCell label="Active Inquiries" value={String(openInquiryCount)} />
                        <StatCell label="Total Portfolio Tracked" value={String(allPublicProperties.length)} />
                        <StatCell
                          label="Market Inventory (Est. USD)"
                          value={formatCompactCurrency(totalPortfolioUsd, 'USD')}
                        />
                      </>
                    ) : role === 'seller' ? (
                      <>
                        <StatCell label="Submitted Mandates" value={String(managedProperties.length)} />
                        <StatCell label="Awaiting Review" value={String(pendingPropCount)} />
                        <StatCell label="Open Buyer Inquiries" value={String(openInquiryCount)} />
                        <StatCell
                          label="Listed Value (Est. USD)"
                          value={formatCompactCurrency(totalPortfolioUsd, 'USD')}
                        />
                      </>
                    ) : (
                      <>
                        <StatCell label="Total Residences" value={String(managedProperties.length)} />
                        <StatCell label="Pending Moderation" value={String(pendingPropCount)} />
                        <StatCell label="Registered Accounts" value={String(users.length)} />
                        <StatCell
                          label="Portfolio Volume (Est. USD)"
                          value={formatCompactCurrency(totalPortfolioUsd, 'USD')}
                        />
                      </>
                    )}
                  </div>

                  {/* Charts Section */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                    <div className="xl:col-span-7 bg-white border border-[#E4E4E0] p-6 md:p-8">
                      <div className="flex items-baseline justify-between gap-4 mb-6">
                        <div>
                          <h3 className="font-serif text-xl text-[#111315]">
                            Valuation by Collection
                          </h3>
                          <p className="text-xs text-[#5A5E63] mt-0.5">
                            Aggregate asking volume in millions (USD equivalent)
                          </p>
                        </div>
                      </div>
                      {chartPortfolioData.length === 0 ? (
                        <div className="h-64 flex items-center justify-center text-sm text-[#5A5E63]">
                          No listing data available yet to visualize.
                        </div>
                      ) : (
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartPortfolioData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="2 4" stroke="#E4E4E0" vertical={false} />
                              <XAxis
                                dataKey="collection"
                                tick={{ fill: '#5A5E63', fontSize: 11 }}
                                axisLine={{ stroke: '#E4E4E0' }}
                                tickLine={false}
                              />
                              <YAxis
                                tick={{ fill: '#5A5E63', fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                                unit="M"
                              />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: '#111315',
                                  border: 'none',
                                  color: '#F8F8F6',
                                  fontSize: 12,
                                }}
                                formatter={(value: unknown) => [`$${value}M`, 'Volume']}
                              />
                              <Bar dataKey="valueUsdM" fill="#111315" radius={[0, 0, 0, 0]} maxBarSize={44} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="xl:col-span-5 bg-white border border-[#E4E4E0] p-6 md:p-8 flex flex-col">
                      <h3 className="font-serif text-xl text-[#111315]">
                        {role === 'buyer' ? 'Recent Activity' : 'Listing Status Mix'}
                      </h3>
                      <p className="text-xs text-[#5A5E63] mt-0.5 mb-6">
                        {role === 'buyer'
                          ? 'Latest viewing requests and status updates'
                          : 'Distribution of live Firestore mandates'}
                      </p>

                      {role === 'buyer' ? (
                        inquiries.length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                            <p className="text-sm text-[#5A5E63]">No viewing requests submitted yet.</p>
                            <button
                              onClick={() => onNavigate('residences')}
                              className="mt-4 text-xs font-medium uppercase tracking-[0.08em] text-[#8C7355] hover:text-[#111315] cursor-pointer"
                            >
                              Browse Residences
                            </button>
                          </div>
                        ) : (
                          <div className="divide-y divide-[#E4E4E0]">
                            {inquiries.slice(0, 4).map((inq) => (
                              <div key={inq.id} className="py-3 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-[#111315] truncate">
                                    {inq.propertyTitle}
                                  </p>
                                  <p className="text-xs text-[#5A5E63] mt-0.5">
                                    {formatDateLabel(inq.createdAt)}
                                  </p>
                                </div>
                                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#8C7355] shrink-0">
                                  {inq.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )
                      ) : statusBreakdown.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                          <p className="text-sm text-[#5A5E63]">
                            No residences persisted yet.
                          </p>
                          {role === 'admin' && (
                            <button
                              onClick={handleSeedPortfolio}
                              disabled={seeding}
                              className="mt-4 text-xs font-medium uppercase tracking-[0.08em] text-[#8C7355] hover:text-[#111315] cursor-pointer"
                            >
                              Publish Showcase Portfolio
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={statusBreakdown}
                                  dataKey="value"
                                  nameKey="name"
                                  innerRadius={48}
                                  outerRadius={76}
                                  paddingAngle={2}
                                >
                                  {statusBreakdown.map((_, idx) => (
                                    <Cell
                                      key={`cell-${idx}`}
                                      fill={CHART_PALETTE[idx % CHART_PALETTE.length]}
                                    />
                                  ))}
                                </Pie>
                                <Tooltip
                                  contentStyle={{
                                    backgroundColor: '#111315',
                                    border: 'none',
                                    color: '#F8F8F6',
                                    fontSize: 12,
                                  }}
                                />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E4E4E0]">
                            {statusBreakdown.map((item, idx) => (
                              <div key={item.name} className="flex items-center justify-between text-xs">
                                <span className="text-[#5A5E63] flex items-center gap-2">
                                  <span
                                    className="w-2.5 h-2.5 inline-block"
                                    style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                                  />
                                  {item.name}
                                </span>
                                <span className="font-mono font-medium text-[#111315] tabular-nums">
                                  {item.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* SHORTLIST / SAVED TAB */}
              {activeTab === 'saved' && (
                savedRecords.length === 0 ? (
                  <EmptyPanel
                    title="Your shortlist is empty"
                    description="Save residences as you explore the portfolio to compare them side by side."
                    actionLabel="Explore Residences"
                    onAction={() => onNavigate('residences')}
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {savedRecords.map((item) => (
                      <div key={item.id} className="bg-white border border-[#E4E4E0] flex flex-col">
                        <button
                          onClick={() => onSelectPropertyById(item.propertyId)}
                          className="aspect-[4/3] overflow-hidden bg-[#EAEAE4] cursor-pointer"
                        >
                          <SafeImage
                            src={item.propertyImageUrl}
                            alt={item.propertyTitle}
                            fallbackTitle={item.propertyTitle}
                            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                          />
                        </button>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-xs text-[#5A5E63]">{item.propertyLocation}</p>
                            <h3 className="font-serif text-2xl text-[#111315] mt-1">
                              {item.propertyTitle}
                            </h3>
                            <p className="font-mono text-sm text-[#111315] mt-2 tabular-nums">
                              {formatCurrency(item.propertyPrice, item.propertyCurrency)}
                            </p>
                          </div>
                          <div className="mt-5 pt-4 border-t border-[#E4E4E0] flex items-center justify-between gap-2">
                            <button
                              onClick={() => onSelectPropertyById(item.propertyId)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[#111315] hover:text-[#8C7355] cursor-pointer"
                            >
                              View Dossier
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                setConfirmState({
                                  open: true,
                                  title: 'Remove from shortlist',
                                  description: `Remove ${item.propertyTitle} from your saved residences?`,
                                  confirmLabel: 'Remove',
                                  destructive: true,
                                  action: async () => {
                                    onRemoveSaved(item.propertyId);
                                  },
                                })
                              }
                              aria-label="Remove saved residence"
                              className="text-[#5A5E63] hover:text-red-700 p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* LISTINGS / MODERATION TABS */}
              {(activeTab === 'listings' || activeTab === 'moderation') && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4 border-b border-[#E4E4E0] overflow-x-auto">
                      {['all', 'pending', 'approved', 'rejected', 'sold'].map((st) => (
                        <button
                          key={st}
                          onClick={() => setStatusFilter(st)}
                          className={`relative pb-2.5 text-xs font-medium tracking-[0.08em] uppercase whitespace-nowrap cursor-pointer ${
                            statusFilter === st
                              ? 'text-[#111315]'
                              : 'text-[#5A5E63] hover:text-[#111315]'
                          }`}
                        >
                          {st}
                          {statusFilter === st && (
                            <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#8C7355]" />
                          )}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => onNavigate('submit')}
                      className="px-5 py-2.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.08em] uppercase inline-flex items-center gap-2 hover:bg-[#26292E] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Submit Residence
                    </button>
                  </div>

                  {filteredManagedProps.length === 0 ? (
                    <EmptyPanel
                      title="No listings in this view"
                      description={
                        role === 'admin' && managedProperties.length === 0
                          ? 'Publish the curated showcase portfolio to populate Firestore immediately, or add a new residence.'
                          : 'Submit a new property mandate or adjust the status filter above.'
                      }
                      actionLabel={
                        role === 'admin' && managedProperties.length === 0
                          ? 'Publish Showcase Portfolio'
                          : 'Submit Residence'
                      }
                      onAction={
                        role === 'admin' && managedProperties.length === 0
                          ? handleSeedPortfolio
                          : () => onNavigate('submit')
                      }
                    />
                  ) : (
                    <div className="bg-white border border-[#E4E4E0] overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[780px]">
                        <thead>
                          <tr className="border-b border-[#E4E4E0] text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">
                            <th className="py-3.5 px-5 font-medium">Residence</th>
                            <th className="py-3.5 px-4 font-medium">Location</th>
                            <th className="py-3.5 px-4 font-medium text-right">Price</th>
                            <th className="py-3.5 px-4 font-medium">Status</th>
                            <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E4E0] text-sm">
                          {filteredManagedProps.map((prop) => (
                            <tr key={prop.id} className="hover:bg-[#F8F8F6]/70 transition-colors">
                              <td className="py-4 px-5">
                                <div className="flex items-center gap-3.5">
                                  <div className="w-16 h-12 shrink-0 overflow-hidden bg-[#EAEAE4]">
                                    <SafeImage
                                      src={prop.imageUrl}
                                      alt={prop.title}
                                      fallbackTitle={prop.title}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-serif text-lg text-[#111315] leading-tight truncate">
                                      {prop.title}
                                    </p>
                                    <p className="text-xs text-[#5A5E63] mt-0.5">
                                      {prop.propertyType} · {prop.sellerName}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-[#5A5E63]">{prop.location}</td>
                              <td className="py-4 px-4 text-right font-mono text-xs text-[#111315] tabular-nums">
                                {formatCurrency(prop.price, prop.currency)}
                              </td>
                              <td className="py-4 px-4">
                                <span
                                  className={`font-mono text-[11px] uppercase tracking-[0.06em] ${
                                    prop.status === 'approved'
                                      ? 'text-emerald-700'
                                      : prop.status === 'rejected'
                                        ? 'text-red-700'
                                        : 'text-[#8C7355]'
                                  }`}
                                >
                                  {prop.status}
                                  {prop.featured ? ' · Featured' : ''}
                                </span>
                                {role === 'admin' && prop.status === 'pending' && (
                                  <input
                                    type="text"
                                    value={adminNotes[prop.id] ?? prop.adminNote ?? ''}
                                    onChange={(e) =>
                                      setAdminNotes((prev) => ({
                                        ...prev,
                                        [prop.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Optional review note..."
                                    className="mt-1.5 block w-44 h-7 px-2 border border-[#E4E4E0] text-xs bg-[#F8F8F6] focus:outline-none focus:border-[#111315]"
                                  />
                                )}
                              </td>
                              <td className="py-4 px-5">
                                <div className="flex items-center justify-end gap-2">
                                  {role === 'admin' && prop.status !== 'approved' && (
                                    <button
                                      onClick={() => handleModeration(prop.id, 'approved')}
                                      title="Approve listing"
                                      className="p-2 border border-[#E4E4E0] hover:border-emerald-700 hover:text-emerald-700 transition-colors cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {role === 'admin' && prop.status === 'pending' && (
                                    <button
                                      onClick={() => handleModeration(prop.id, 'rejected')}
                                      title="Reject listing"
                                      className="p-2 border border-[#E4E4E0] hover:border-red-700 hover:text-red-700 transition-colors cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {role === 'admin' && (
                                    <button
                                      onClick={() => handleToggleFeatured(prop)}
                                      title={prop.featured ? 'Unfeature' : 'Feature on homepage'}
                                      className={`p-2 border transition-colors cursor-pointer ${
                                        prop.featured
                                          ? 'border-[#8C7355] text-[#8C7355]'
                                          : 'border-[#E4E4E0] text-[#5A5E63] hover:text-[#111315]'
                                      }`}
                                    >
                                      <Star className="w-3.5 h-3.5" fill={prop.featured ? 'currentColor' : 'none'} />
                                    </button>
                                  )}
                                  {role === 'seller' && prop.status === 'approved' && (
                                    <button
                                      onClick={() =>
                                        setConfirmState({
                                          open: true,
                                          title: 'Mark residence as sold',
                                          description: `Mark ${prop.title} as sold? Sold listings are locked from further edits.`,
                                          confirmLabel: 'Mark Sold',
                                          action: async () => {
                                            await markPropertySold(prop.id);
                                            notify('success', 'Marked as sold', prop.title);
                                            await loadDashboardData();
                                            onPortfolioChanged();
                                          },
                                        })
                                      }
                                      className="px-2.5 py-1.5 border border-[#E4E4E0] text-[11px] uppercase tracking-[0.06em] hover:border-[#111315] cursor-pointer"
                                    >
                                      Sold
                                    </button>
                                  )}
                                  {prop.status !== 'sold' && (
                                    <button
                                      onClick={() => onEditProperty(prop)}
                                      title="Edit listing"
                                      className="p-2 border border-[#E4E4E0] text-[#5A5E63] hover:text-[#111315] hover:border-[#111315] transition-colors cursor-pointer"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    onClick={() =>
                                      setConfirmState({
                                        open: true,
                                        title: 'Delete listing permanently',
                                        description: `Are you sure you want to delete ${prop.title}? This cannot be undone.`,
                                        confirmLabel: 'Delete Listing',
                                        destructive: true,
                                        action: async () => {
                                          await deletePropertyListing(prop.id);
                                          notify('success', 'Listing deleted', prop.title);
                                          await loadDashboardData();
                                          onPortfolioChanged();
                                        },
                                      })
                                    }
                                    title="Delete listing"
                                    className="p-2 border border-[#E4E4E0] text-[#5A5E63] hover:text-red-700 hover:border-red-700 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* INQUIRIES TAB */}
              {activeTab === 'inquiries' && (
                inquiries.length === 0 ? (
                  <EmptyPanel
                    title="No inquiries yet"
                    description={
                      role === 'buyer'
                        ? 'Request a private viewing from any residence dossier to track appointments here.'
                        : 'Private buyer inquiries and viewing requests will appear in this queue.'
                    }
                    actionLabel={role === 'buyer' ? 'Browse Residences' : undefined}
                    onAction={role === 'buyer' ? () => onNavigate('residences') : undefined}
                  />
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inq) => {
                      const isOpen = inq.status === 'new' || inq.status === 'scheduled';
                      return (
                        <div key={inq.id} className="bg-white border border-[#E4E4E0] p-6">
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div>
                              <p className="text-xs text-[#5A5E63]">
                                {formatDateLabel(inq.createdAt)}
                                {inq.preferredDate ? ` · Preferred: ${inq.preferredDate}` : ''}
                                <span className="mx-2 text-[#C8C8C2]">·</span>
                                <span className="font-mono uppercase text-[#8C7355]">
                                  {inq.status}
                                </span>
                              </p>
                              <h3 className="font-serif text-2xl text-[#111315] mt-1">
                                {inq.propertyTitle}
                              </h3>
                              <p className="text-xs text-[#5A5E63] mt-1">
                                From {inq.buyerName} ({inq.buyerEmail})
                              </p>
                            </div>

                            {role === 'buyer' && isOpen && (
                              <button
                                onClick={() =>
                                  setConfirmState({
                                    open: true,
                                    title: 'Cancel viewing inquiry',
                                    description: `Cancel your request for ${inq.propertyTitle}?`,
                                    confirmLabel: 'Cancel Request',
                                    destructive: true,
                                    action: async () => {
                                      await handleInquiryAction(inq.id, 'cancelled');
                                    },
                                  })
                                }
                                className="px-4 py-2 border border-[#E4E4E0] text-xs font-medium text-[#5A5E63] hover:text-red-700 hover:border-red-700 transition-colors cursor-pointer self-start"
                              >
                                Cancel Inquiry
                              </button>
                            )}
                            {role === 'admin' && (
                              <button
                                onClick={() =>
                                  setConfirmState({
                                    open: true,
                                    title: 'Delete inquiry',
                                    description: 'Permanently remove this inquiry record?',
                                    confirmLabel: 'Delete',
                                    destructive: true,
                                    action: async () => {
                                      await deleteInquiry(inq.id);
                                      notify('success', 'Inquiry deleted');
                                      await loadDashboardData();
                                    },
                                  })
                                }
                                className="p-2 text-[#5A5E63] hover:text-red-700 cursor-pointer self-start"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          <p className="text-sm text-[#26292E] leading-relaxed mt-4 pt-4 border-t border-[#E4E4E0]">
                            {inq.message}
                          </p>

                          {inq.sellerNote && (
                            <p className="text-xs text-[#5A5E63] mt-3 bg-[#F8F8F6] px-3.5 py-2.5">
                              Representative note: {inq.sellerNote}
                            </p>
                          )}

                          {(role === 'seller' || role === 'admin') && isOpen && (
                            <div className="mt-5 pt-4 border-t border-[#E4E4E0] flex flex-col sm:flex-row gap-3">
                              <input
                                type="text"
                                value={replyDrafts[inq.id] ?? inq.sellerNote ?? ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({
                                    ...prev,
                                    [inq.id]: e.target.value,
                                  }))
                                }
                                placeholder="Add scheduling confirmation or note..."
                                className="flex-1 h-10 px-3.5 bg-[#F8F8F6] border border-[#E4E4E0] text-sm focus:outline-none focus:border-[#111315]"
                              />
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  onClick={() => handleInquiryAction(inq.id, 'scheduled')}
                                  className="px-4 h-10 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.06em] uppercase hover:bg-[#26292E] cursor-pointer"
                                >
                                  Schedule
                                </button>
                                <button
                                  onClick={() => handleInquiryAction(inq.id, 'completed')}
                                  className="px-4 h-10 border border-[#E4E4E0] text-xs font-medium text-[#111315] hover:border-[#111315] cursor-pointer"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleInquiryAction(inq.id, 'declined')}
                                  className="px-4 h-10 border border-[#E4E4E0] text-xs font-medium text-red-700 hover:border-red-700 cursor-pointer"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              )}

              {/* ADMIN USERS TAB */}
              {activeTab === 'users' && role === 'admin' && (
                <div className="bg-white border border-[#E4E4E0] overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                      <tr className="border-b border-[#E4E4E0] text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">
                        <th className="py-3.5 px-5 font-medium">Member</th>
                        <th className="py-3.5 px-4 font-medium">Email</th>
                        <th className="py-3.5 px-4 font-medium">Company</th>
                        <th className="py-3.5 px-5 font-medium text-right">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E0] text-sm">
                      {users.map((usr) => (
                        <tr key={usr.uid} className="hover:bg-[#F8F8F6]/70">
                          <td className="py-4 px-5 font-medium text-[#111315]">{usr.fullName}</td>
                          <td className="py-4 px-4 text-[#5A5E63]">{usr.email}</td>
                          <td className="py-4 px-4 text-[#5A5E63]">{usr.company || '—'}</td>
                          <td className="py-4 px-5 text-right">
                            <select
                              value={usr.role}
                              onChange={async (e) => {
                                const nextRole = e.target.value as UserRole;
                                try {
                                  await adminUpdateUserRole(usr.uid, nextRole);
                                  notify('success', 'Role updated', `${usr.fullName} is now ${nextRole}.`);
                                  await loadDashboardData();
                                } catch (error) {
                                  notify('error', 'Role update failed', parseFriendlyFirebaseError(error));
                                }
                              }}
                              className="h-9 px-3 bg-[#F8F8F6] border border-[#E4E4E0] text-xs capitalize focus:outline-none focus:border-[#111315] cursor-pointer"
                            >
                              <option value="buyer">Buyer</option>
                              <option value="seller">Seller</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PROFILE TAB */}
              {activeTab === 'profile' && (
                <form
                  onSubmit={handleProfileSave}
                  className="max-w-xl bg-white border border-[#E4E4E0] p-8 space-y-6"
                >
                  <div>
                    <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full h-11 px-4 bg-[#F8F8F6] border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                      Email Address (Verified)
                    </label>
                    <input
                      type="email"
                      disabled
                      value={profile.email}
                      className="w-full h-11 px-4 bg-[#F2F2EE] border border-[#E4E4E0] text-sm text-[#5A5E63]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                      Direct Telephone
                    </label>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="+44 20 7946 0000"
                      className="w-full h-11 px-4 bg-[#F8F8F6] border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                      Family Office / Brokerage
                    </label>
                    <input
                      type="text"
                      value={profileCompany}
                      onChange={(e) => setProfileCompany(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-11 px-4 bg-[#F8F8F6] border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                    />
                  </div>
                  <div className="pt-4 border-t border-[#E4E4E0] flex items-center justify-between gap-4">
                    <span className="text-xs text-[#5A5E63] capitalize">Role: {role}</span>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-6 py-3 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </main>
      </div>

      <ConfirmDialog
        open={Boolean(confirmState?.open)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        destructive={confirmState?.destructive}
        busy={confirmBusy}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white p-6">
      <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-[#5A5E63]">
        {label}
      </p>
      <p className="font-mono text-2xl md:text-3xl font-medium text-[#111315] mt-2 tabular-nums">
        {value}
      </p>
    </div>
  );
}

function EmptyPanel({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-white border border-[#E4E4E0] py-16 px-6 text-center">
      <h3 className="font-serif text-2xl text-[#111315]">{title}</h3>
      <p className="text-sm text-[#5A5E63] leading-relaxed mt-2 max-w-md mx-auto">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-6 px-6 py-3 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
