import type { Contact } from '@/lib/types';
import { CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Phone, Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface AssignedContact extends Contact {
  assignmentRole: 'Primary' | 'Secondary';
}

export function PropertyContacts({ contacts }: { contacts: AssignedContact[] }) {
  if (!contacts || contacts.length === 0) {
    return (
      <>
        <CardTitle>Assigned Contacts</CardTitle>
        <p className="text-sm text-muted-foreground">No contacts assigned to this property.</p>
      </>
    )
  }

  return (
    <div className="space-y-4">
      <CardTitle>Assigned Contacts</CardTitle>
      <div className="space-y-4">
        {contacts.sort((a, b) => (a.assignmentRole === 'Primary' ? -1 : 1)).map((contact) => (
          <div key={contact.id} className="flex items-center gap-4">
            <Avatar>
              <AvatarImage src={contact.avatarUrl} alt={contact.name} />
              <AvatarFallback>
                {contact.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-grow">
              <div className="flex items-center gap-2">
                <p className="font-medium">{contact.name}</p>
                <Badge variant={contact.assignmentRole === 'Primary' ? 'default' : 'secondary'}>
                  {contact.assignmentRole}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{contact.jobTitle}</p>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" size="icon" asChild>
                    <a href={`mailto:${contact.email}`}>
                        <Mail className="h-4 w-4" />
                        <span className="sr-only">Email</span>
                    </a>
                </Button>
                <Button variant="outline" size="icon" asChild>
                    <a href={`tel:${contact.phone}`}>
                        <Phone className="h-4 w-4" />
                        <span className="sr-only">Call</span>
                    </a>
                </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
