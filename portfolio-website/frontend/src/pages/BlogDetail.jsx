import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getBlogBySlug } from '../services/api';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Separator } from '../components/ui/separator';
import { ArrowLeft, Calendar, Eye, User, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadBlog();
  }, [slug]);

  const loadBlog = async () => {
    try {
      setLoading(true);
      const response = await getBlogBySlug(slug);
      setBlog(response.data);
    } catch (error) {
      console.error('Error loading blog:', error);
      setError(error.response?.status === 404 ? 'Blog post not found' : 'Failed to load blog post');
    } finally {
      setLoading(false);
    }
  };

  // Enhanced markdown parser with Tailwind classes
  const parseMarkdown = (content) => {
    const lines = content.split('\n');
    const elements = [];
    let inCodeBlock = false;
    let codeBlockContent = [];
    let codeBlockLanguage = '';
    let inList = false;
    let listItems = [];

    const processInlineMarkdown = (text) => {
      // Bold: **text** or __text__
      text = text.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-foreground">$1</strong>');
      text = text.replace(/__(.+?)__/g, '<strong class="font-bold text-foreground">$1</strong>');

      // Italic: *text* or _text_
      text = text.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');
      text = text.replace(/_(.+?)_/g, '<em class="italic">$1</em>');

      // Inline code: `code`
      text = text.replace(/`(.+?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-primary">$1</code>');

      // Links: [text](url)
      text = text.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline underline-offset-4">$1</a>');

      return text;
    };

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc pl-6 space-y-2 mb-6">
            {listItems.map((item, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: processInlineMarkdown(item) }} className="pl-1" />
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    lines.forEach((line, index) => {
      // Handle code blocks
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          // End of code block
          elements.push(
            <div key={`code-${elements.length}`} className="mb-6 rounded-lg overflow-hidden border border-border/50 shadow-sm">
              <div className="bg-muted/50 px-4 py-2 border-b border-border/50 text-xs font-mono text-muted-foreground uppercase">{codeBlockLanguage || 'Code'}</div>
              <pre className="bg-muted/30 p-4 overflow-x-auto">
                <code className={cn("text-sm font-mono", codeBlockLanguage ? `language-${codeBlockLanguage}` : '')}>
                  {codeBlockContent.join('\n')}
                </code>
              </pre>
            </div>
          );
          codeBlockContent = [];
          codeBlockLanguage = '';
          inCodeBlock = false;
        } else {
          // Start of code block
          flushList();
          codeBlockLanguage = line.trim().substring(3).trim();
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      // Skip empty lines (but preserve in code blocks)
      if (line.trim() === '') {
        flushList();
        return;
      }

      // Headings
      if (line.startsWith('#### ')) {
        flushList();
        elements.push(<h5 key={`h5-${index}`} className="text-xl font-bold mt-8 mb-4">{line.substring(5)}</h5>);
        return;
      }
      if (line.startsWith('### ')) {
        flushList();
        elements.push(<h4 key={`h4-${index}`} className="text-2xl font-bold mt-10 mb-4">{line.substring(4)}</h4>);
        return;
      }
      if (line.startsWith('## ')) {
        flushList();
        elements.push(<h3 key={`h3-${index}`} className="text-3xl font-bold mt-12 mb-6 pb-2 border-b border-border">{line.substring(3)}</h3>);
        return;
      }
      if (line.startsWith('# ')) {
        flushList();
        elements.push(<h2 key={`h2-${index}`} className="text-4xl font-bold mt-16 mb-8">{line.substring(2)}</h2>);
        return;
      }

      // Lists (unordered)
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        inList = true;
        listItems.push(line.trim().substring(2));
        return;
      }

      // Lists (ordered)
      const orderedListMatch = line.trim().match(/^(\d+)\.\s+(.+)$/);
      if (orderedListMatch) {
        if (!inList || listItems.length === 0) {
          flushList();
          inList = 'ordered';
          listItems = [];
        }
        // Simplified handling for ordered lists in this custom parser, improving it would require refactoring flushList logic significantly to distinguish ol/ul
        // For now treating as unordered list items but prepending number is simplest safe change without rewriting entire parser logic
        listItems.push(`${orderedListMatch[1]}. ${orderedListMatch[2]}`);
        return;
      }

      // Blockquote
      if (line.startsWith('> ')) {
        flushList();
        elements.push(
          <blockquote key={`quote-${index}`} className="border-l-4 border-primary/50 pl-4 py-1 italic text-muted-foreground my-6 bg-muted/20 rounded-r-md">
            <p dangerouslySetInnerHTML={{ __html: processInlineMarkdown(line.substring(2)) }} />
          </blockquote>
        );
        return;
      }

      // Horizontal rule
      if (line.trim() === '---' || line.trim() === '***') {
        flushList();
        elements.push(<Separator key={`hr-${index}`} className="my-8" />);
        return;
      }

      // Regular paragraph
      flushList();
      elements.push(
        <p key={`p-${index}`} className="leading-7 mb-6" dangerouslySetInnerHTML={{ __html: processInlineMarkdown(line) }} />
      );
    });

    // Flush any remaining list items
    flushList();

    return elements;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground font-sans">
        <Navbar />
        <main className="container mx-auto px-4 py-24 max-w-4xl space-y-8">
          <div className="space-y-4 text-center mx-auto max-w-2xl">
            <Skeleton className="h-4 w-32 mx-auto" />
            <Skeleton className="h-12 w-3/4 mx-auto" />
            <div className="flex justify-center gap-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <Skeleton className="w-full aspect-[21/9] rounded-xl" />
          <div className="space-y-4 max-w-2xl mx-auto">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </main>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <h1 className="text-6xl font-black text-primary mb-4 opacity-20">404</h1>
          <h2 className="text-2xl font-bold mb-4">{error || 'Blog post not found'}</h2>
          <Button variant="outline" onClick={() => navigate('/blog')} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/10">
      <Navbar />

      <main className="container mx-auto px-4 py-24 max-w-4xl">
        <Button variant="ghost" onClick={() => navigate('/blog')} className="mb-8 hover:bg-transparent hover:text-primary pl-0 gap-2 group">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to All Posts
        </Button>

        <article className="animate-in fade-in duration-700 space-y-8">
          {/* Header */}
          <header className="space-y-6 text-center max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
              {blog.author && (
                <div className="flex items-center gap-1.5">
                  <User className="h-4 w-4 text-primary" />
                  <span>{blog.author}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{formatDate(blog.published_at || blog.created_at)}</span>
              </div>
              {blog.views > 0 && (
                <div className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-primary" />
                  <span>{blog.views} views</span>
                </div>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight">
              {blog.title}
            </h1>

            {blog.tags && (
              <div className="flex flex-wrap justify-center gap-2">
                {blog.tags.split(',').map((tag, i) => (
                  <Badge key={i} variant="secondary" className="px-3 py-1 font-normal text-sm">{tag.trim()}</Badge>
                ))}
              </div>
            )}
          </header>

          {/* Featured Image */}
          {blog.featured_image && (
            <div className="rounded-2xl overflow-hidden border border-border/40 bg-muted/20 shadow-lg aspect-[21/9]">
              <img src={blog.featured_image} alt={blog.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Excerpt */}
          {blog.excerpt && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 md:p-8 max-w-3xl mx-auto my-8">
              <p className="text-lg md:text-xl font-medium leading-relaxed italic text-foreground/90">{blog.excerpt}</p>
            </div>
          )}

          {/* Content */}
          <div className="max-w-3xl mx-auto text-lg blog-content">
            {parseMarkdown(blog.content)}
          </div>

          <Separator className="my-12" />

          {/* Footer */}
          <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 py-8 max-w-3xl mx-auto text-muted-foreground text-sm">
            <div className="flex flex-col gap-1">
              <p>Published on {formatDate(blog.published_at || blog.created_at)}</p>
              {blog.updated_at && new Date(blog.updated_at) > new Date(blog.created_at) && (
                <p className="italic">Last updated: {formatDate(blog.updated_at)}</p>
              )}
            </div>
            <Button onClick={() => navigate('/blog')} className="gap-2">
              Read More Articles <ArrowLeft className="h-4 w-4 rotate-180" />
            </Button>
          </footer>
        </article>
      </main>
    </div>
  );
};

export default BlogDetail;
