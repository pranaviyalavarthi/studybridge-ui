import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export default function Schedule() {
  const { toast } = useToast();

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const tutorId = me?.role === 'tutor' ? me.id : null;

  const [selected, setSelected] = useState(new Date());
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [price, setPrice] = useState('50');
  const [isSaving, setIsSaving] = useState(false);
  const selectedISO = useMemo(() => (selected ? selected.toISOString().slice(0, 10) : ''), [selected]);

  const {
    data: slots = [],
    isLoading: isSlotsLoading,
    refetch: refetchSlots,
  } = useQuery({
    queryKey: ['availability', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}/availability`),
    enabled: !!tutorId,
  });

  const daySlots = useMemo(
    () => slots.filter((s) => s.startTime && s.startTime.startsWith(selectedISO)),
    [slots, selectedISO]
  );
  const isValidRange = useMemo(() => start < end, [start, end]);

  const addSlot = async () => {
    if (!selected || !isValidRange || !tutorId || isSaving) return;

    const toDateTime = (dateStr, timeStr) => {
      const d = new Date(`${dateStr}T${timeStr}:00`);
      return d.toISOString().slice(0, 19).replace('T', ' ');
    };

    const startTime = toDateTime(selectedISO, start);
    const endTime = toDateTime(selectedISO, end);
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast({
        title: 'Invalid price',
        description: 'Please enter a positive price for this slot.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      await apiFetch(`/tutors/${tutorId}/availability`, {
        method: 'POST',
        body: JSON.stringify({ startTime, endTime, price: numericPrice }),
      });

      await refetchSlots();

      toast({
        title: 'Slot added',
        description: 'Your availability slot has been saved.',
      });
    } catch (err) {
      toast({
        title: 'Could not save slot',
        description: err.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };
  const removeSlot = async (slotId) => {
    if (!tutorId) return;
    try {
      await apiFetch(`/tutors/${tutorId}/availability/${slotId}`, {
        method: 'DELETE',
      });
      await refetchSlots();
      toast({
        title: 'Slot removed',
        description: 'The availability slot has been deleted.',
      });
    } catch (err) {
      toast({
        title: 'Could not remove slot',
        description: err.message || 'Please try again.',
        variant: 'destructive',
      });
    }
  };
  return <div className="max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Schedule</h1>
      <div className="grid gap-4 md:grid-cols-2 items-start">
        <Card>
          <CardHeader>
            <CardTitle>Select Dates</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <DayPicker
              mode="single"
              selected={selected}
              onSelect={setSelected}
              weekStartsOn={1}
              className="w-full max-w-xs sm:max-w-sm"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Set Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">{selectedISO || 'No date selected'}</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start">Start</Label>
                  <Input id="start" type="time" value={start} onChange={e => setStart(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end">End</Label>
                  <Input id="end" type="time" value={end} onChange={e => setEnd(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  min="1"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                />
              </div>
              <Button
                onClick={addSlot}
                disabled={!selected || !isValidRange || !tutorId || isSaving}
              >
                {isSaving ? 'Saving...' : 'Add Time Slot'}
              </Button>
              <div className="space-y-2">
                <div className="text-sm font-medium">Slots for {selectedISO || '—'}</div>
                {isSlotsLoading ? (
                  <div className="text-sm text-muted-foreground">Loading slots...</div>
                ) : daySlots.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No slots for this day.</div>
                ) : (
                  <ul className="divide-y rounded-md border">
                    {daySlots
                      .slice()
                      .sort(
                        (a, b) =>
                          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
                      )
                      .map((s) => (
                        <li
                          key={s.id}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2"
                        >
                          <span className="text-sm">
                            {new Date(s.startTime).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true,
                            })}{' '}
                            -{' '}
                            {new Date(s.endTime).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true,
                            })}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeSlot(s.id)}
                          >
                            Remove
                          </Button>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Availability</CardTitle>
        </CardHeader>
        <CardContent>
          {!tutorId ? (
            <div className="text-sm text-muted-foreground">
              Availability is only visible for tutor accounts.
            </div>
          ) : isSlotsLoading ? (
            <div className="text-sm text-muted-foreground">Loading availability...</div>
          ) : slots.length === 0 ? (
            <div className="text-sm text-muted-foreground">No availability added yet.</div>
          ) : (
            <div className="space-y-2">
              {Array.from(
                new Map(
                  slots.map((s) => [s.startTime.slice(0, 10), true])
                ).keys()
              )
                .sort()
                .map((date) => (
                  <div key={date} className="rounded-md border">
                    <div className="px-3 py-2 text-sm font-medium bg-muted/40">
                      {new Date(date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </div>
                    <ul className="divide-y">
                      {slots
                        .filter((s) => s.startTime.startsWith(date))
                        .sort(
                          (a, b) =>
                            new Date(a.startTime).getTime() -
                            new Date(b.startTime).getTime()
                        )
                        .map((s) => (
                          <li
                            key={s.id}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2"
                          >
                            <span className="text-sm">
                              {new Date(s.startTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                              })}{' '}
                              -{' '}
                              {new Date(s.endTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                              })}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeSlot(s.id)}
                            >
                              Remove
                            </Button>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>;
}