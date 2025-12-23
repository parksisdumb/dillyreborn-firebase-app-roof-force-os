'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Pencil, Loader2, CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Lead } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { updateLead } from '@/lib/actions';
import { ScrollArea } from '../ui/scroll-area';
import { Textarea } from '../ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '../ui/calendar';
import { Switch } from '../ui/switch';

const formSchema = z.object({
  opportunityName: z.string().min(2, 'Opportunity name is required.'),
  opportunityType: z.enum(['Repair', 'Maintenance', 'Replacement', 'Coating', 'New Build']),
  estimatedValue: z.coerce.number().positive('Must be a positive number.'),
  probability: z.coerce.number().min(0).max(100).optional(),
  expectedCloseDate: z.date().optional(),
  status: z.enum(['Active', 'Delayed', 'Won', 'Lost', 'New', 'Contacted', 'Qualified', 'Proposal']),
  nextFollowUpAt: z.date().optional(),
  delayReason: z.enum(['Budget', 'Timing', 'Decision-maker unavailable', 'Tenant issue']).optional(),
  riskScore: z.coerce.number().min(0).max(100).optional(),
  competitorsInvolved: z.boolean().optional(),
  scopeSummary: z.string().optional(),
  insuranceInvolved: z.boolean().optional(),
  emergencyRepair: z.boolean().optional(),
  warrantyRequired: z.boolean().optional(),
});

type EditLeadFormProps = {
  lead: Lead;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditLeadForm({ lead, isOpen, onOpenChange }: EditLeadFormProps) {
  const [isSaving, setIsSaving] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        ...lead,
        estimatedValue: lead.estimatedValue || 0,
        probability: lead.probability || undefined,
        expectedCloseDate: lead.expectedCloseDate ? new Date(lead.expectedCloseDate) : undefined,
        nextFollowUpAt: lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt) : undefined,
        riskScore: lead.riskScore || undefined,
        competitorsInvolved: lead.competitorsInvolved || false,
        insuranceInvolved: lead.insuranceInvolved || false,
        emergencyRepair: lead.emergencyRepair || false,
        warrantyRequired: lead.warrantyRequired || false,
        delayReason: lead.delayReason || undefined,
        scopeSummary: lead.scopeSummary || '',
    },
  });

  React.useEffect(() => {
    if (isOpen) {
      form.reset({
        ...lead,
        estimatedValue: lead.estimatedValue || 0,
        probability: lead.probability || undefined,
        expectedCloseDate: lead.expectedCloseDate ? new Date(lead.expectedCloseDate) : undefined,
        nextFollowUpAt: lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt) : undefined,
        riskScore: lead.riskScore || undefined,
        competitorsInvolved: lead.competitorsInvolved || false,
        insuranceInvolved: lead.insuranceInvolved || false,
        emergencyRepair: lead.emergencyRepair || false,
        warrantyRequired: lead.warrantyRequired || false,
        delayReason: lead.delayReason || undefined,
        scopeSummary: lead.scopeSummary || '',
      });
    }
  }, [isOpen, lead, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSaving(true);
    const result = await updateLead(lead.id, {
      ...values,
      expectedCloseDate: values.expectedCloseDate?.toISOString(),
      nextFollowUpAt: values.nextFollowUpAt?.toISOString(),
    });
    setIsSaving(false);

    if (result.success) {
      toast({
        title: 'Opportunity Updated',
        description: `"${values.opportunityName}" has been updated.`,
      });
      onOpenChange(false);
      window.location.reload();
    } else {
      toast({
        title: 'Error Updating Opportunity',
        description: result.error || 'An unknown error occurred.',
        variant: 'destructive',
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-6 w-6 text-primary" />
            Edit Opportunity
          </DialogTitle>
          <DialogDescription>
            Update the details for "{lead.opportunityName}".
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <ScrollArea className="h-[60vh] pr-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="opportunityName"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Opportunity Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Highrise Tower Roof Replacement" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="opportunityType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Opportunity Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="Replacement">Replacement</SelectItem>
                          <SelectItem value="Repair">Repair</SelectItem>
                          <SelectItem value="Maintenance">Maintenance</SelectItem>
                          <SelectItem value="Coating">Coating</SelectItem>
                          <SelectItem value="New Build">New Build</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="New">New</SelectItem>
                          <SelectItem value="Contacted">Contacted</SelectItem>
                          <SelectItem value="Qualified">Qualified</SelectItem>
                          <SelectItem value="Proposal">Proposal</SelectItem>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Delayed">Delayed</SelectItem>
                          <SelectItem value="Won">Won</SelectItem>
                          <SelectItem value="Lost">Lost</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="estimatedValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Value</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="120000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="probability"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Probability (%)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="75" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expectedCloseDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Expected Close Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                              {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nextFollowUpAt"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Next Follow-up</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                              {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2 my-4 border-t pt-4">
                  <h3 className="text-lg font-medium">Execution & Risk</h3>
                </div>

                <FormField
                  control={form.control}
                  name="riskScore"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Risk Score (1-100)</FormLabel>
                      <FormControl><Input type="number" placeholder="30" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="delayReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delay Reason</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select a reason" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="Budget">Budget</SelectItem>
                          <SelectItem value="Timing">Timing</SelectItem>
                          <SelectItem value="Decision-maker unavailable">Decision-maker unavailable</SelectItem>
                          <SelectItem value="Tenant issue">Tenant issue</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="competitorsInvolved"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <FormLabel>Competitors Involved?</FormLabel>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    </FormItem>
                  )}
                />
                
                <div className="md:col-span-2 my-4 border-t pt-4">
                  <h3 className="text-lg font-medium">Roofing Scope</h3>
                </div>

                <FormField
                  control={form.control}
                  name="scopeSummary"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Scope Summary</FormLabel>
                      <FormControl><Textarea placeholder="Describe the scope of work..." {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="insuranceInvolved"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <FormLabel>Insurance Involved?</FormLabel>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="emergencyRepair"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <FormLabel>Emergency Repair?</FormLabel>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="warrantyRequired"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <FormLabel>Warranty Required?</FormLabel>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    </FormItem>
                  )}
                />
                
              </div>
            </ScrollArea>
            <DialogFooter className="pt-6">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>) : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
