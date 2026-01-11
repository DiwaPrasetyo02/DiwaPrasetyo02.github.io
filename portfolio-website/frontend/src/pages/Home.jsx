import { useEffect, useState } from 'react';
import { FaGithub, FaLinkedin, FaTwitter, FaEnvelope, FaPhone, FaMapMarkerAlt, FaFileDownload, FaInstagram, FaFacebook, FaPinterest, FaYoutube, FaDribbble, FaBehance, FaMedium, FaStackOverflow, FaTiktok, FaWhatsapp, FaTelegram, FaDiscord, FaSlack, FaGoogleDrive, FaGlobe, FaChevronRight } from 'react-icons/fa';
import { getAbout, getStack, getProjects, getExperience, getEducation, getSocialLinks, submitContact } from '../services/api';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Separator } from '../components/ui/separator';
import { Skeleton } from '../components/ui/skeleton';

const Home = () => {
  const [about, setAbout] = useState(null);
  const [stack, setStack] = useState([]);
  const [projects, setProjects] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitStatus, setSubmitStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [aboutRes, stackRes, projectsRes, expRes, eduRes, socialRes] = await Promise.all([
        getAbout().catch(() => ({ data: null })),
        getStack().catch(() => ({ data: [] })),
        getProjects().catch(() => ({ data: [] })),
        getExperience().catch(() => ({ data: [] })),
        getEducation().catch(() => ({ data: [] })),
        getSocialLinks().catch(() => ({ data: [] })),
      ]);

      setAbout(aboutRes.data);
      setStack(stackRes.data);
      setProjects(projectsRes.data);
      setExperience(expRes.data);
      setEducation(eduRes.data);
      setSocialLinks(socialRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitContact(contactForm);
      setSubmitStatus('success');
      setContactForm({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitStatus(null), 3000);
    } catch (error) {
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus(null), 3000);
    }
  };

  const iconMap = {
    GitHub: FaGithub,
    LinkedIn: FaLinkedin,
    Twitter: FaTwitter,
    Instagram: FaInstagram,
    Facebook: FaFacebook,
    Pinterest: FaPinterest,
    YouTube: FaYoutube,
    Youtube: FaYoutube,
    Dribbble: FaDribbble,
    Behance: FaBehance,
    Medium: FaMedium,
    StackOverflow: FaStackOverflow,
    'Stack Overflow': FaStackOverflow,
    TikTok: FaTiktok,
    Tiktok: FaTiktok,
    WhatsApp: FaWhatsapp,
    Whatsapp: FaWhatsapp,
    Telegram: FaTelegram,
    Discord: FaDiscord,
    Slack: FaSlack,
    'Google Drive': FaGoogleDrive,
    Drive: FaGoogleDrive,
    Website: FaGlobe,
    Globe: FaGlobe,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center space-y-4 flex-col">
        <Skeleton className="h-12 w-48 rounded-md" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-[250px]" />
          <Skeleton className="h-4 w-[200px]" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/10">
      <Navbar />

      <main className="container mx-auto px-4 py-16 space-y-24">
        {/* Hero Section */}
        <section id="home" className="flex flex-col items-center justify-center text-center space-y-8 py-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          {about && (
            <>
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-bold tracking-tighter sm:text-5xl xl:text-7xl/none bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
                  {about.title}
                </h1>
                <h2 className="text-xl md:text-2xl text-muted-foreground font-medium">
                  {about.subtitle}
                </h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mx-auto">
                  {about.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-4 justify-center">
                {socialLinks.map((link) => {
                  const Icon = iconMap[link.platform] || FaGlobe;
                  return (
                    <Button key={link.id} variant="outline" size="icon" asChild className="rounded-full hover:scale-110 transition-transform">
                      <a href={link.url} target="_blank" rel="noopener noreferrer" title={link.platform}>
                        <Icon className="h-4 w-4" />
                        <span className="sr-only">{link.platform}</span>
                      </a>
                    </Button>
                  );
                })}
              </div>

              {about.resume_url && (
                <Button asChild size="lg" className="rounded-full px-8">
                  <a href={about.resume_url} target="_blank" rel="noopener noreferrer">
                    <FaFileDownload className="mr-2 h-4 w-4" /> Download Resume
                  </a>
                </Button>
              )}
            </>
          )}
        </section>

        <Separator />

        {/* Tech Stack */}
        {stack.length > 0 && (
          <section id="stack" className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-3xl font-bold tracking-tight text-center">Tech Stack</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {stack.map((item) => (
                <div key={item.id} className="flex flex-col items-center space-y-2 p-4 bg-secondary/20 rounded-xl hover:bg-secondary/40 transition-colors cursor-default border border-transparent hover:border-border">
                  {item.icon && <img src={item.icon} alt={item.name} className="w-8 h-8 object-contain" />}
                  <span className="font-medium text-sm">{item.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects Section */}
        {projects.length > 0 && (
          <section id="projects" className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold tracking-tight">Featured Projects</h2>
              {/* Optional: <Button variant="ghost">View All <FaChevronRight className="ml-2 h-4 w-4" /></Button> */}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Card key={project.id} className="group overflow-hidden border-border/40 bg-card/50 hover:bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  {project.image && (
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={project.image}
                        alt={project.title}
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="line-clamp-1">{project.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{project.short_description || project.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {project.technologies && project.technologies.split(',').slice(0, 3).map((tech, i) => (
                        <Badge key={i} variant="secondary" className="px-2 py-0 h-6 text-[10px]">{tech.trim()}</Badge>
                      ))}
                      {project.technologies && project.technologies.split(',').length > 3 && (
                        <Badge variant="outline" className="px-2 py-0 h-6 text-[10px]">+{project.technologies.split(',').length - 3}</Badge>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end gap-2">
                    {project.github_url && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                          <FaGithub className="mr-2 h-3.5 w-3.5" /> Code
                        </a>
                      </Button>
                    )}
                    {project.live_url && (
                      <Button size="sm" asChild>
                        <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                          Live Demo
                        </a>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Experience & Education Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Experience */}
          {experience.length > 0 && (
            <section id="experience" className="space-y-6">
              <h2 className="text-2xl font-bold tracking-tight">Experience</h2>
              <div className="space-y-6 relative border-l border-border ml-3 pl-8 py-2">
                {experience.map((exp) => (
                  <div key={exp.id} className="relative">
                    <span className="absolute -left-[38px] top-1 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
                    <div className="space-y-1">
                      <h3 className="font-semibold leading-none">{exp.position}</h3>
                      <p className="text-sm text-primary font-medium">{exp.company}</p>
                      <p className="text-sm text-muted-foreground">{exp.start_date} - {exp.end_date || 'Present'}</p>
                    </div>
                    {exp.description && (
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {education.length > 0 && (
            <section id="education" className="space-y-6">
              <h2 className="text-2xl font-bold tracking-tight">Education</h2>
              <div className="space-y-4">
                {education.map((edu) => (
                  <Card key={edu.id} className="border-border/40 bg-card/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{edu.degree}</CardTitle>
                      <CardDescription>{edu.institution}</CardDescription>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground pb-4">
                      <div className="flex justify-between items-center">
                        <span>{edu.field}</span>
                        <span className="font-medium text-foreground">{edu.start_date} - {edu.end_date}</span>
                      </div>
                      {edu.grade && <div className="mt-2 text-xs">Grade: {edu.grade}</div>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Contact Section */}
        <section id="contact" className="max-w-2xl mx-auto space-y-8 py-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Get in Touch</h2>
            <p className="text-muted-foreground">Have a project in mind or just want to say hi?</p>
          </div>

          <Card>
            <form onSubmit={handleContactSubmit}>
              <CardContent className="space-y-4 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium">Name</label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">Email</label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="subject" className="text-sm font-medium">Subject</label>
                  <Input
                    id="subject"
                    placeholder="Project Inquiry"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-medium">Message</label>
                  <Textarea
                    id="message"
                    placeholder="Tell me about your project..."
                    rows={5}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" size="lg">Send Message</Button>

                {submitStatus === 'success' && (
                  <p className="text-green-500 text-center text-sm font-medium animate-in fade-in">Message sent successfully!</p>
                )}
                {submitStatus === 'error' && (
                  <p className="text-destructive text-center text-sm font-medium animate-in fade-in">Failed to send message. Please try again.</p>
                )}
              </CardFooter>
            </form>
          </Card>
        </section>

      </main>

      <footer className="border-t border-border/40 py-8 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} {about?.title || 'Portfolio'}. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
