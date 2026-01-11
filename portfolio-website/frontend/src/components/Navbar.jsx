import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, User, Code, FolderGit2, Briefcase, GraduationCap, Mail, MoreHorizontal } from 'lucide-react';
import { cn } from '../lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollThreshold = window.innerHeight * 0.2; // Move after scrolling 20% of viewport
      setIsScrolled(window.scrollY > scrollThreshold);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMenuClick = (item) => {
    if (item.path) {
      navigate(item.path);
    } else if (item.id) {
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => scrollToSection(item.id), 100);
      } else {
        scrollToSection(item.id);
      }
    }
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'about', label: 'About', icon: User },
    { id: 'stack', label: 'Skills', icon: Code },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'contact', label: 'Contact', icon: Mail },
    { id: 'blog', label: 'Blog', icon: MoreHorizontal, path: '/blog' },
  ];

  const isActive = (item) => {
    return location.pathname === item.path || 
           (location.pathname === '/' && !item.path && item.id === 'home');
  };

  return (
    <TooltipProvider delayDuration={0}>
      <nav
        className={cn(
          "fixed z-50 transition-all duration-300 ease-out will-change-transform",
          isScrolled 
            ? "right-4 top-1/2 -translate-y-1/2" 
            : "bottom-8 left-1/2 -translate-x-1/2"
        )}
        style={{ 
          transform: isScrolled 
            ? 'translateY(-50%)' 
            : 'translateX(-50%)',
          transition: 'transform 0.3s ease-out, right 0.3s ease-out, bottom 0.3s ease-out, left 0.3s ease-out, top 0.3s ease-out'
        }}
      >
        <div
          className={cn(
            "bg-gray-50/80 dark:bg-neutral-900/80 backdrop-blur-xl border border-border/40 shadow-2xl p-2 rounded-full",
            isScrolled ? "flex flex-col" : "flex flex-row"
          )}
        >
          {menuItems.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => handleMenuClick(item)}
                  className={cn(
                    "relative flex items-center justify-center p-3 rounded-full transition-colors duration-200",
                    "hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                    isScrolled ? "my-1" : "mx-1",
                    isActive(item)
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  style={{ 
                    transform: 'none',
                    willChange: 'auto'
                  }}
                >
                  <item.icon className="w-5 h-5 sm:w-6 sm:h-6 pointer-events-none" />
                  <span className="sr-only">{item.label}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side={isScrolled ? "left" : "top"} className="font-medium bg-foreground text-background">
                <p>{item.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </nav>
    </TooltipProvider>
  );
};

export default Navbar;
