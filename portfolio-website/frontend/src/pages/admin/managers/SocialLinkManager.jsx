import { useState, useEffect } from 'react';
import { getSocialLinks, adminCreateSocialLink, adminUpdateSocialLink, adminDeleteSocialLink } from '../../../services/api';
import { Edit, Trash, Plus, Loader2, Link as LinkIcon, ExternalLink } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Label } from '../../../components/ui/label';

const SocialLinkManager = ({ onUpdate }) => {
  const [links, setLinks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [form, setForm] = useState({ platform: '', url: '', icon: '', order_index: 0 });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getSocialLinks();
      setLinks(res.data);
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to load social links' });
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      editing ? await adminUpdateSocialLink(editing.id, form) : await adminCreateSocialLink(form);
      setMessage({ type: 'success', text: 'Social link saved!' });
      close();
      load();
      if (onUpdate) onUpdate();
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to save social link' });
    } finally {
      setLoading(false);
    }
  };

  const close = () => {
    setShowModal(false);
    setEditing(null);
    setForm({ platform: '', url: '', icon: '', order_index: 0 });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this social link?')) {
      setLoading(true);
      try {
        await adminDeleteSocialLink(id);
        setMessage({ type: 'success', text: 'Link deleted!' });
        load();
        if (onUpdate) onUpdate();
      } catch (e) {
        setMessage({ type: 'error', text: 'Failed to delete' });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Social Links</h2>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Link
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {links.map((item) => (
          <Card key={item.id} className="relative group">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center gap-2">
                  {item.icon ? <img src={item.icon} alt={item.platform} className="w-5 h-5 rounded-full object-cover" onError={(e) => { e.target.style.display = 'none' }} /> : <LinkIcon className="w-5 h-5" />}
                  {item.platform}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <a href={item.url} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate block flex items-center gap-1">
                {item.url} <ExternalLink className="w-3 h-3" />
              </a>

              <div className="pt-2 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="outline" size="sm" onClick={() => {
                  setEditing(item);
                  setForm({
                    platform: item.platform || '',
                    url: item.url || '',
                    icon: item.icon || '',
                    order_index: item.order_index || 0
                  });
                  setShowModal(true);
                }}>
                  <Edit className="h-4 w-4 mr-1" /> Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>
                  <Trash className="h-4 w-4 mr-1" /> Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Link' : 'Add New Link'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Platform *</Label>
                <Input name="platform" value={form.platform} onChange={handleChange} placeholder="e.g. GitHub" required />
              </div>

              <div className="space-y-2">
                <Label>URL *</Label>
                <Input name="url" value={form.url} onChange={handleChange} placeholder="https://..." required />
              </div>

              <div className="space-y-2">
                <Label>Icon URL</Label>
                <Input name="icon" value={form.icon} onChange={handleChange} placeholder="https://..." />
              </div>

              <div className="space-y-2">
                <Label>Order Index</Label>
                <Input type="number" name="order_index" value={form.order_index} onChange={(e) => setForm({ ...form, order_index: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Saving...' : editing ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SocialLinkManager;
