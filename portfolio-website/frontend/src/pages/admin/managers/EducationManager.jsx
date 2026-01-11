import { useState, useEffect } from 'react';
import { getEducation, adminCreateEducation, adminUpdateEducation, adminDeleteEducation } from '../../../services/api';
import { GraduationCap, Edit, Trash, Plus, Loader2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Textarea } from '../../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Label } from '../../../components/ui/label';

const EducationManager = ({ onUpdate }) => {
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [form, setForm] = useState({ institution: '', degree: '', field: '', description: '', start_date: '', end_date: '', grade: '', order_index: 0 });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getEducation();
      setData(res.data);
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to load education data' });
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      editing ? await adminUpdateEducation(editing.id, form) : await adminCreateEducation(form);
      setMessage({ type: 'success', text: 'Education saved successfully!' });
      close();
      load();
      if (onUpdate) onUpdate();
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to save education' });
    } finally {
      setLoading(false);
    }
  };

  const close = () => {
    setShowModal(false);
    setEditing(null);
    setForm({ institution: '', degree: '', field: '', description: '', start_date: '', end_date: '', grade: '', order_index: 0 });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this education entry?')) {
      setLoading(true);
      try {
        await adminDeleteEducation(id);
        setMessage({ type: 'success', text: 'Education deleted!' });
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
        <h2 className="text-3xl font-bold tracking-tight">Education</h2>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Education
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.map((item) => (
          <Card key={item.id} className="relative group">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{item.degree}</CardTitle>
                  <CardDescription className="font-semibold text-primary">{item.institution}</CardDescription>
                </div>
                <GraduationCap className="text-muted-foreground w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>{item.field}</div>
              <div className="text-muted-foreground">{item.start_date} - {item.end_date}</div>
              {item.grade && <div>Grade: {item.grade}</div>}

              <div className="pt-2 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="outline" size="sm" onClick={() => {
                  setEditing(item);
                  setForm({
                    institution: item.institution || '',
                    degree: item.degree || '',
                    field: item.field || '',
                    description: item.description || '',
                    start_date: item.start_date || '',
                    end_date: item.end_date || '',
                    grade: item.grade || '',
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
            <DialogTitle>{editing ? 'Edit Education' : 'Add New Education'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Institution *</Label>
                  <Input name="institution" value={form.institution} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label>Degree *</Label>
                  <Input name="degree" value={form.degree} onChange={handleChange} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Field of Study</Label>
                <Input name="field" value={form.field} onChange={handleChange} />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea name="description" value={form.description} onChange={handleChange} rows={3} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input name="start_date" value={form.start_date} onChange={handleChange} placeholder="2019" />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input name="end_date" value={form.end_date} onChange={handleChange} placeholder="2023" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Grade/GPA</Label>
                  <Input name="grade" value={form.grade} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label>Order Index</Label>
                  <Input type="number" name="order_index" value={form.order_index} onChange={(e) => setForm({ ...form, order_index: parseInt(e.target.value) || 0 })} />
                </div>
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

export default EducationManager;
