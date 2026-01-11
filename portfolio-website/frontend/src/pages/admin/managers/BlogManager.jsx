import { useState, useEffect } from 'react';
import { adminGetBlogs, adminCreateBlog, adminUpdateBlog, adminDeleteBlog } from '../../../services/api';
import { Edit, Trash, Plus, Loader2, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Textarea } from '../../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../../components/ui/card';
import { Checkbox } from '../../../components/ui/checkbox';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';

const BlogManager = ({ onUpdate }) => {
  const [blogs, setBlogs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featured_image: '',
    published: false,
    tags: '',
    author: '',
  });

  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    setLoading(true);
    try {
      const response = await adminGetBlogs();
      setBlogs(response.data);
    } catch (error) {
      console.error('Error loading blogs:', error);
      setMessage({ type: 'error', text: 'Failed to load blogs' });
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const dataToSubmit = {
        ...formData,
        slug: formData.slug || generateSlug(formData.title),
        excerpt: formData.excerpt?.trim() || null,
        featured_image: formData.featured_image?.trim() || null,
        tags: formData.tags?.trim() || null,
        author: formData.author?.trim() || null,
      };

      if (editingItem) {
        await adminUpdateBlog(editingItem.id, dataToSubmit);
        setMessage({ type: 'success', text: 'Blog updated successfully!' });
      } else {
        await adminCreateBlog(dataToSubmit);
        setMessage({ type: 'success', text: 'Blog created successfully!' });
      }
      closeModal();
      loadBlogs();
      if (onUpdate) onUpdate();
    } catch (error) {
      const msg = error.response?.data?.detail || error.message || 'Failed to save blog';
      setMessage({ type: 'error', text: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      slug: item.slug || '',
      excerpt: item.excerpt || '',
      content: item.content || '',
      featured_image: item.featured_image || '',
      published: item.published || false,
      tags: item.tags || '',
      author: item.author || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      setLoading(true);
      try {
        await adminDeleteBlog(id);
        setMessage({ type: 'success', text: 'Blog deleted successfully!' });
        loadBlogs();
        if (onUpdate) onUpdate();
      } catch (error) {
        setMessage({ type: 'error', text: 'Failed to delete blog' });
      } finally {
        setLoading(false);
      }
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      featured_image: '',
      published: false,
      tags: '',
      author: '',
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Blog Posts</h2>
        <Button onClick={() => setShowModal(true)} disabled={loading}>
          <Plus className="mr-2 h-4 w-4" /> Add Blog
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
          {message.text}
        </div>
      )}

      {loading && blogs.length === 0 ? (
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
          {blogs.map((item) => (
            <Card key={item.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl line-clamp-1" title={item.title}>{item.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <span className="font-mono text-xs bg-muted px-1 rounded">/{item.slug}</span>
                      {item.published ? <Badge variant="default" className="bg-green-500 hover:bg-green-600">Published</Badge> : <Badge variant="secondary">Draft</Badge>}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-2">
                <p className="text-sm text-muted-foreground line-clamp-3">{item.excerpt || item.content?.substring(0, 150)}...</p>
                <div className="text-xs text-muted-foreground flex justify-between pt-2">
                  <span>Views: {item.views}</span>
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" size="sm" onClick={() => handleEdit(item)}>
                  <Edit className="h-4 w-4 mr-2" /> Edit
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(item.id)}>
                  <Trash className="h-4 w-4 mr-2" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Blog' : 'Add New Blog'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input name="title" value={formData.title} onChange={handleChange} required />
              </div>

              <div className="space-y-2">
                <Label>Slug</Label>
                <Input name="slug" value={formData.slug} onChange={handleChange} placeholder="auto-generated-if-empty" />
              </div>

              <div className="space-y-2">
                <Label>Excerpt (max 500 chars)</Label>
                <Textarea name="excerpt" value={formData.excerpt} onChange={handleChange} rows={2} maxLength={500} />
              </div>

              <div className="space-y-2">
                <Label>Content * (Markdown Supported)</Label>
                <Textarea name="content" value={formData.content} onChange={handleChange} rows={12} required className="font-mono text-sm" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Featured Image URL</Label>
                  <Input name="featured_image" value={formData.featured_image} onChange={handleChange} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>Author</Label>
                  <Input name="author" value={formData.author} onChange={handleChange} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tags (comma separated)</Label>
                <Input name="tags" value={formData.tags} onChange={handleChange} placeholder="React, Tech, etc." />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <Checkbox
                  id="published"
                  checked={formData.published}
                  onCheckedChange={(checked) => setFormData({ ...formData, published: checked })}
                />
                <label htmlFor="published" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Publish (visible to public)
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={closeModal}>Cancel</Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Saving...' : editingItem ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BlogManager;
