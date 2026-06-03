import { useState, useEffect, type FormEvent } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { useDebounce } from './hooks/useDebounce.js';
import { Button } from './components/Button.js';
import { Sidebar } from './components/Sidebar.js';
import { LoadingBar, PageLoader } from './components/Loader.js';
import { Role, type ContentItem } from './types/index.js';
import api from './api/client.js';
import { Search, Plus, Trash2, Edit3, Shield, User as UserIcon, BarChart, Users, Zap, FileText, Bell, Menu } from 'lucide-react';
import { toast } from 'sonner';
import './index.css';

function App() {
    const [token, setToken] = useLocalStorage<string | null>('auth_token', null);
    const [isAppInitializing, setIsAppInitializing] = useState(!!token);
    const [user, setUser] = useState<any>(null);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [currentView, setCurrentView] = useState('dashboard');
    const [searchTerm, setSearchTerm] = useState('');
    const [content, setContent] = useState<ContentItem[]>([]);
    const [activities, setActivities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
    const [formData, setFormData] = useState({ title: '', body: '' });
    const [profileName, setProfileName] = useState('');
    const [profileEmail, setProfileEmail] = useState('');
    const [isProfileLoaded, setIsProfileLoaded] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const debouncedSearch = useDebounce(searchTerm, 500);

    const timeAgo = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        if (seconds < 60) return 'just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return new Date(date).toLocaleDateString();
    };

    useEffect(() => {
        if (token && !isProfileLoaded) {
            api.get('/profile')
                .then((res: any) => {
                    setUser(res.data.user);
                    setUserRole(res.data.user.role);
                    setProfileName(res.data.user.name || res.data.user.id);
                    setProfileEmail(res.data.user.email || `${res.data.user.id.toLowerCase()}@platform.io`);
                    setIsProfileLoaded(true);
                    setIsAppInitializing(false);
                })
                .catch(() => {
                    setToken(null);
                    setUser(null);
                    setUserRole(null);
                    setIsAppInitializing(false);
                });
        }
    }, [token, setToken, isProfileLoaded]);

    const handleUpdateProfile = async (e: FormEvent) => {
        e.preventDefault();

        // Validation
        if (!profileName.trim()) {
            toast.error('Display Name is required');
            return;
        }
        if (!profileEmail.trim() || !profileEmail.includes('@')) {
            toast.error('Valid Email Address is required');
            return;
        }

        setIsLoading(true);
        try {
            const res = await api.put('/profile', { name: profileName, email: profileEmail });
            setUser(res.data.user);
            fetchActivities();
            toast.success('Profile updated successfully');
        } catch (err) {
            toast.error('Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            if (currentView === 'content') fetchContent();
            if (currentView === 'dashboard') fetchActivities();
        }
    }, [token, debouncedSearch, currentView]);

    const fetchContent = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/content');
            const filtered = res.data.filter((item: ContentItem) =>
                item.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                item.body.toLowerCase().includes(debouncedSearch.toLowerCase())
            );
            setContent(filtered);
        } catch (err) {
            console.error('Failed to fetch content', err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchActivities = async () => {
        try {
            const res = await api.get('/activities');
            setActivities(res.data);
        } catch (err) {
            console.error('Failed to fetch activities', err);
        }
    };

    const handleLogin = (role: string) => {
        const mockToken = role === 'ADMIN' ? 'admin-token' : role === 'EDITOR' ? 'editor-token' : 'contributor-token';
        setToken(mockToken);
        setIsProfileLoaded(false); // Trigger profile fetch for new user
        toast.info(`Logged in as ${role.toLowerCase()}`);
    };

    const handleLogout = () => {
        setToken(null);
        setUserRole(null);
        setContent([]);
        setActivities([]);
        setIsProfileLoaded(false);
        toast.info('Logged out successfully');
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim() || !formData.body.trim()) {
            toast.warning('Please fill in all fields');
            return;
        }
        setIsLoading(true);
        try {
            if (editingItem) {
                await api.put(`/content/${editingItem.id}`, formData);
                toast.success('Asset updated successfully');
            } else {
                await api.post('/content', formData);
                toast.success('New asset created');
            }
            setIsModalOpen(false);
            setEditingItem(null);
            setFormData({ title: '', body: '' });
            fetchContent();
            fetchActivities();
        } catch (err: any) {
            toast.error('Permission denied: Insufficient role');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Delete this item?')) return;
        try {
            await api.delete(`/content/${id}`);
            toast.success('Asset removed from database');
            fetchContent();
            fetchActivities();
        } catch (err: any) {
            toast.error('Only administrators can perform deletions');
        }
    };

    const renderDashboard = () => (
        <div>
            <h1>Overview</h1>
            <div className="stats-grid">
                <div className="stat-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <BarChart size={20} color="hsl(var(--muted-foreground))" />
                        <span style={{ fontSize: '0.75rem', color: '#10b981' }}>+12%</span>
                    </div>
                    <h4>Total Content</h4>
                    <span className="stat-value">{content.length} Items</span>
                </div>
                <div className="stat-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Users size={20} color="hsl(var(--muted-foreground))" />
                    </div>
                    <h4>Connected Users</h4>
                    <span className="stat-value">1,204</span>
                </div>
                <div className="stat-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Zap size={20} color="hsl(var(--muted-foreground))" />
                    </div>
                    <h4>API Health</h4>
                    <span className="stat-value" style={{ color: '#10b981' }}>Optimal</span>
                </div>
            </div>

            <div className="card">
                <h2>Recent Activity</h2>
                <p>Track the latest updates to your content and platform performance here.</p>
                <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {activities.length > 0 ? (
                        activities.map((act) => (
                            <div key={act.id} style={{ display: 'flex', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid hsl(var(--border))' }}>
                                <div style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    backgroundColor: act.type === 'DELETE' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
                                    marginTop: '6px'
                                }} />
                                <div>
                                    <p style={{ margin: 0, color: 'hsl(var(--foreground))', fontSize: '0.875rem', fontWeight: 500 }}>{act.message}</p>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>
                                        {act.user} • {timeAgo(act.timestamp)}
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p style={{ textAlign: 'center', color: 'hsl(var(--muted-foreground))', padding: '1rem' }}>No recent activity to show.</p>
                    )}
                </div>
            </div>
        </div>
    );

    const renderContentManager = () => (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ margin: 0 }}>Content Manager</h1>
                {(userRole === Role.ADMIN || userRole === Role.EDITOR) && (
                    <Button size="sm" onClick={() => { setEditingItem(null); setFormData({ title: '', body: '' }); setIsModalOpen(true); }}>
                        <Plus size={16} /> Create New
                    </Button>
                )}
            </div>

            <div className="search-container">
                <div className="input-container">
                    <Search className="input-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Filter database..."
                        className="input-with-icon"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="content-list">
                {isLoading ? (
                    <p>Fetching resources...</p>
                ) : content.length > 0 ? (
                    content.map((item) => (
                        <div key={item.id} className="content-item">
                            <div>
                                <h3>{item.title}</h3>
                                <p>{item.body}</p>
                            </div>
                            {(userRole === Role.ADMIN || userRole === Role.EDITOR) && (
                                <div className="actions">
                                    <Button variant="ghost" size="sm" onClick={() => {
                                        setEditingItem(item);
                                        setFormData({ title: item.title, body: item.body });
                                        setIsModalOpen(true);
                                    }}>
                                        <Edit3 size={16} />
                                    </Button>
                                    {userRole === Role.ADMIN && (
                                        <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                                            <Trash2 size={16} />
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div style={{ textAlign: 'center', padding: '3rem', border: '1px dashed hsl(var(--border))', borderRadius: 'var(--radius)' }}>
                        <FileText size={40} color="hsl(var(--muted-foreground))" style={{ marginBottom: '1rem' }} />
                        <p>No content fragments found in the repository.</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderSettings = () => (
        <div style={{ maxWidth: '600px' }}>
            <h1>Account Settings</h1>
            <div className="card">
                <form onSubmit={handleUpdateProfile}>
                    <div className="form-group">
                        <label>Display Name</label>
                        <input
                            type="text"
                            value={profileName}
                            onChange={e => setProfileName(e.target.value)}
                            placeholder="Enter your name"
                        />
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            value={profileEmail}
                            onChange={e => setProfileEmail(e.target.value)}
                            placeholder="Enter your email"
                        />
                        <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'hsl(var(--muted-foreground))' }}>
                            Your email is used for platform notifications.
                        </p>
                    </div>
                    <div style={{ marginTop: '2rem' }}>
                        <Button type="submit" isLoading={isLoading}>Update Profile</Button>
                    </div>
                </form>
            </div>
        </div>
    );

    if (isAppInitializing) {
        return <PageLoader />;
    }

    if (!token) {
        return (
            <div className="login-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="card" style={{ maxWidth: '380px', width: '100%', textAlign: 'center', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                    <Shield size={40} strokeWidth={2.5} style={{ marginBottom: '1rem' }} />
                    <h1 style={{ fontSize: '1.5rem' }}>Management Portal</h1>
                    <p style={{ fontSize: '0.875rem' }}>Access your enterprise dashboard</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '2rem' }}>
                        <Button onClick={() => handleLogin('ADMIN')}>Administrator Access</Button>
                        <Button variant="secondary" onClick={() => handleLogin('EDITOR')}>Editor Access</Button>
                        <Button variant="ghost" onClick={() => handleLogin('CONTRIBUTOR')}>Contributor Access</Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="app-layout">
            <LoadingBar isLoading={isLoading} />
            <Sidebar
                currentView={currentView}
                onViewChange={setCurrentView}
                onLogout={handleLogout}
                userRole={userRole}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="main-content">
                <header className="auth-bar" style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', marginBottom: '2rem' }}>
                    <button className="mobile-toggle" onClick={() => setIsSidebarOpen(true)}>
                        <Menu size={20} />
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: 'auto' }}>
                        {userRole && (
                            <span className={`role-badge role-${userRole.toLowerCase()}`}>
                                {userRole}
                            </span>
                        )}
                        <Bell size={18} color="hsl(var(--muted-foreground))" style={{ cursor: 'pointer' }} />
                    </div>
                </header>

                <div className="view-container">
                    {currentView === 'dashboard' && renderDashboard()}
                    {currentView === 'content' && renderContentManager()}
                    {currentView === 'settings' && renderSettings()}
                </div>
            </main>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h2>{editingItem ? 'Edit Fragment' : 'New Fragment'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label>Asset Title</label>
                                <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea required value={formData.body} onChange={e => setFormData({ ...formData, body: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                                <Button variant="ghost" type="button" size="sm" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                <Button type="submit" size="sm" isLoading={isLoading}>Save Entry</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;

