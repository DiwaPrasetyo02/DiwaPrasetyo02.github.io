import { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, NavLink } from 'react-router-dom';
import { adminLogout, getAbout, getStack, getProjects, getExperience, getEducation, getSocialLinks, adminGetContacts, adminGetBlogs } from '../../services/api';
import { Home, User, Code, FolderGit2, Briefcase, GraduationCap, Link as LinkIcon, Mail, BookOpen, LogOut, Menu, X, LayoutDashboard } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Separator } from '../../components/ui/separator';
import { cn } from '../../lib/utils';
import AboutManager from './managers/AboutManager';
import StackManager from './managers/StackManager';
import ProjectManager from './managers/ProjectManager';
import ExperienceManager from './managers/ExperienceManager';
import EducationManager from './managers/EducationManager';
import SocialLinkManager from './managers/SocialLinkManager';
import ContactManager from './managers/ContactManager';
import BlogManager from './managers/BlogManager';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({
    about: false,
    stack: 0,
    projects: 0,
    experience: 0,
    education: 0,
    socialLinks: 0,
    contacts: 0,
    blogs: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [aboutRes, stackRes, projectsRes, expRes, eduRes, socialRes, contactsRes, blogsRes] = await Promise.all([
        getAbout().catch(() => ({ data: null })),
        getStack().catch(() => ({ data: [] })),
        getProjects().catch(() => ({ data: [] })),
        getExperience().catch(() => ({ data: [] })),
        getEducation().catch(() => ({ data: [] })),
        getSocialLinks().catch(() => ({ data: [] })),
        adminGetContacts().catch(() => ({ data: [] })),
        adminGetBlogs().catch(() => ({ data: [] })),
      ]);

      setStats({
        about: !!aboutRes.data,
        stack: stackRes.data.length,
        projects: projectsRes.data.length,
        experience: expRes.data.length,
        education: eduRes.data.length,
        socialLinks: socialRes.data.length,
        contacts: contactsRes.data.filter(c => !c.is_read).length,
        blogs: blogsRes.data.length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login');
  };

  const navItems = [
    { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/admin/about", icon: User, label: "About" },
    { to: "/admin/stack", icon: Code, label: "Stack" },
    { to: "/admin/projects", icon: FolderGit2, label: "Projects" },
    { to: "/admin/experience", icon: Briefcase, label: "Experience" },
    { to: "/admin/education", icon: GraduationCap, label: "Education" },
    { to: "/admin/social-links", icon: LinkIcon, label: "Social Links" },
    { to: "/admin/blog", icon: BookOpen, label: "Blog" },
    { to: "/admin/contacts", icon: Mail, label: "Contacts", badge: stats.contacts },
  ];

  const DashboardHome = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground">Welcome back to your portfolio administration.</p>
      </div>
      <Separator />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="About" value={stats.about ? 'Configured' : 'Not Set'} icon={User} />
        <StatCard title="Stack Items" value={stats.stack} icon={Code} />
        <StatCard title="Projects" value={stats.projects} icon={FolderGit2} />
        <StatCard title="Experience" value={stats.experience} icon={Briefcase} />
        <StatCard title="Education" value={stats.education} icon={GraduationCap} />
        <StatCard title="Social Links" value={stats.socialLinks} icon={LinkIcon} />
        <StatCard title="Unread Contacts text-destructive" value={stats.contacts} icon={Mail} highlight={stats.contacts > 0} />
        <StatCard title="Blog Posts" value={stats.blogs} icon={BookOpen} />
      </div>
    </div>
  );

  const StatCard = ({ title, value, icon: Icon, highlight }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-4 w-4 text-muted-foreground", highlight && "text-destructive")} />
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold", highlight && "text-destructive")}>{value}</div>
      </CardContent>
    </Card>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transition-transform duration-300 lg:transform-none flex flex-col",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-border">
          <h2 className="text-lg font-semibold tracking-tight">Admin Panel</h2>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              <span className="flex-1">{item.label}</span>
              {item.badge > 0 && (
                <span className="ml-auto bg-destructive text-destructive-foreground py-0.5 px-2 rounded-full text-xs">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="p-4 border-t border-border space-y-2">
          <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/')}>
            <Home className="mr-2 h-4 w-4" /> View Site
          </Button>
          <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border flex items-center px-6 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="h-6 w-6" />
          </Button>
          <span className="ml-4 font-semibold">Admin Dashboard</span>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-6xl">
            <Routes>
              <Route path="dashboard" element={<DashboardHome />} />
              <Route path="about" element={<AboutManager onUpdate={loadStats} />} />
              <Route path="stack" element={<StackManager onUpdate={loadStats} />} />
              <Route path="projects" element={<ProjectManager onUpdate={loadStats} />} />
              <Route path="experience" element={<ExperienceManager onUpdate={loadStats} />} />
              <Route path="education" element={<EducationManager onUpdate={loadStats} />} />
              <Route path="social-links" element={<SocialLinkManager onUpdate={loadStats} />} />
              <Route path="blog" element={<BlogManager onUpdate={loadStats} />} />
              <Route path="contacts" element={<ContactManager onUpdate={loadStats} />} />
              <Route path="/" element={<DashboardHome />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
