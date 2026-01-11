import { useState, useEffect } from 'react';
import { getExperience, adminCreateExperience, adminUpdateExperience, adminDeleteExperience } from '../../../services/api';
import { Edit, Trash, Plus, Loader2, Briefcase } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Textarea } from '../../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Checkbox } from '../../../components/ui/checkbox';
import { Label } from '../../../components/ui/label';

const ExperienceManager = ({ onUpdate }) => {
  const [experiences, setExperiences] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({
    company: '', position: '', description: '', start_date: '', end_date: '',
    location: '', is_current: false, order_index: 0
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await getExperience();
      setExperiences(response.data);
    } catch (error) {
      console.error('Error:', error);
      setMessage({ type: 'error', text: 'Failed to load experience data' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await adminUpdateExperience(editingItem.id, formData);
        setMessage({ type: 'success', text: 'Experience updated successfully!' });
      } else {
        await adminCreateExperience(formData);
        setMessage({ type: 'success', text: 'Experience created successfully!' });
      }
      closeModal();
      loadData();
      if (onUpdate) onUpdate();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save experience' });
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({ company: '', position: '', description: '', start_date: '', end_date: '', location: '', is_current: false, order_index: 0 });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this experience entry?')) {
      setLoading(true);
      try {
        await adminDeleteExperience(id);
        setMessage({ type: 'success', text: 'Experience deleted successfully!' });
        loadData();
        if (onUpdate) onUpdate();
      } catch (error) {
        setMessage({ type: 'error', text: 'Failed to delete experience' });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Experience</h2>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Experience
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {experiences.map((item) => (
          <Card key={item.id} className="relative group">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{item.position}</CardTitle>
                  <CardDescription className="font-semibold text-primary">{item.company}</CardDescription>
                </div>
                <Briefcase className="text-muted-foreground w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="text-muted-foreground">
                {item.start_date} - {item.is_current ? 'Present' : item.end_date}
              </div>
              {item.location && <div>{item.location}</div>}
              <div className="pt-2 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="outline" size="sm" onClick={() => {
                  setEditingItem(item);
                  setFormData({
                    company: item.company || '',
                    position: item.position || '',
                    description: item.description || '',
                    start_date: item.start_date || '',
                    end_date: item.end_date || '',
                    location: item.location || '',
                    is_current: item.is_current || false,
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
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Experience' : 'Add New Experience'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company *</Label>
                  <Input name="company" value={formData.company} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label>Position *</Label>
                  <Input name="position" value={formData.position} onChange={handleChange} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea name="description" value={formData.description} onChange={handleChange} rows={4} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="text" name="start_date" value={formData.start_date} onChange={handleChange} placeholder="Jan 2023" />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="text" name="end_date" value={formData.end_date} onChange={handleChange} disabled={formData.is_current} placeholder="Dec 2023" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-end">
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input name="location" value={formData.location} onChange={handleChange} />
                </div>
                <div className="space-y-2 pb-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="is_current"
                      checked={formData.is_current}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_current: checked })}
                    />
                    <label htmlFor="is_current" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Currently Working Here
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Order Index</Label>
                <Input type="number" name="order_index" value={formData.order_index} onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) || 0 })} />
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

export default ExperienceManager;
