import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBlogs } from '../services/api';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Calendar, Eye } from 'lucide-react';

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      const response = await getBlogs();
      setBlogs(response.data);
    } catch (error) {
      console.error('Error loading blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/10">
      <Navbar />

      <main className="container mx-auto px-4 py-24 space-y-12">
        <section className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">Blog</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Thoughts, tutorials, and insights about web development and technology</p>
        </section>

        <section>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-video w-full rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">No blog posts yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-1000">
              {blogs.map((blog) => (
                <Link key={blog.id} to={`/blog/${blog.slug}`} className="group h-full">
                  <Card className="h-full overflow-hidden border-border/40 bg-card/50 hover:bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col">
                    {blog.featured_image && (
                      <div className="relative aspect-video overflow-hidden border-b border-border/40">
                        <img
                          src={blog.featured_image}
                          alt={blog.title}
                          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <CardHeader className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{formatDate(blog.created_at)}</span>
                        </div>
                        {blog.views > 0 && (
                          <div className="flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" />
                            <span>{blog.views}</span>
                          </div>
                        )}
                      </div>
                      <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">{blog.title}</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4 flex-1">
                      {blog.excerpt && <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">{blog.excerpt}</p>}
                    </CardContent>

                    <CardFooter className="pt-0">
                      {blog.tags && (
                        <div className="flex flex-wrap gap-2">
                          {blog.tags.split(',').slice(0, 3).map((tag, i) => (
                            <Badge key={i} variant="secondary" className="px-2 py-0 h-6 text-[10px]">{tag.trim()}</Badge>
                          ))}
                        </div>
                      )}
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default BlogList;
