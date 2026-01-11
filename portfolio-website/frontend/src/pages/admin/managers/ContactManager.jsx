import { useState, useEffect } from 'react';
import { adminGetContacts, adminMarkContactRead, adminDeleteContact } from '../../../services/api';
import { Trash, Mail, MailOpen, Loader2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';

const ContactManager = ({ onUpdate }) => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminGetContacts();
      setContacts(res.data);
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to load messages' });
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await adminMarkContactRead(id);
      load();
      if (onUpdate) onUpdate();
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to mark as read' });
    }
  };

  const deleteItem = async (id) => {
    if (window.confirm('Delete this message?')) {
      try {
        await adminDeleteContact(id);
        setMessage({ type: 'success', text: 'Message deleted' });
        load();
        if (onUpdate) onUpdate();
      } catch (e) {
        setMessage({ type: 'error', text: 'Failed to delete message' });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Contact Messages</h2>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
          {message.text}
        </div>
      )}

      {loading && contacts.length === 0 ? (
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
          {contacts.map((msg) => (
            <Card key={msg.id} className={`${!msg.is_read ? 'border-primary/50 bg-primary/5' : ''}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {msg.name}
                    {!msg.is_read && <Badge variant="default" className="bg-orange-500 hover:bg-orange-600">NEW</Badge>}
                  </CardTitle>
                  <CardDescription>{msg.email}</CardDescription>
                </div>
                {!msg.is_read ? <Mail className="text-orange-500 h-5 w-5" /> : <MailOpen className="text-muted-foreground h-5 w-5" />}
              </CardHeader>
              <CardContent className="space-y-2">
                {msg.subject && <div className="font-semibold text-sm">Subject: {msg.subject}</div>}
                <div className="text-sm text-foreground/80 whitespace-pre-wrap">{msg.message}</div>
                <div className="text-xs text-muted-foreground pt-4">Received: {new Date(msg.created_at).toLocaleString()}</div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                {!msg.is_read && (
                  <Button variant="outline" size="sm" onClick={() => markRead(msg.id)}>
                    Mark Read
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive/90 hover:bg-destructive/10" onClick={() => deleteItem(msg.id)}>
                  <Trash className="h-4 w-4 mr-2" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
          {contacts.length === 0 && <p className="text-muted-foreground col-span-2 text-center py-8">No messages yet.</p>}
        </div>
      )}
    </div>
  );
};

export default ContactManager;
