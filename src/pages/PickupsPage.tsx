import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus, Calendar as CalendarIcon, Trash2, User, MapPin, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { wastePickupsApi } from '@/services/api';
import type { WastePickup, CreateWastePickup } from '@/types/api';
import { useToast } from '@/hooks/use-toast';

export const PickupsPage: React.FC = () => {
  const [pickups, setPickups] = useState<WastePickup[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const { toast } = useToast();

  const [formData, setFormData] = useState<CreateWastePickup>({
    pickup_address: '',
    waste_type: 'DOMESTIC',
    notes: '',
    scheduled_date: '',
  });

  const fetchPickups = async () => {
    try {
      setLoading(true);
      const response = await wastePickupsApi.getAll();
      setPickups(response.data);
    } catch (error) {
      console.error('Failed to fetch pickups:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pickup requests",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDate) {
      toast({
        title: "Error",
        description: "Please select a pickup date",
        variant: "destructive",
      });
      return;
    }

    try {
      const pickupData = {
        ...formData,
        scheduled_date: selectedDate.toISOString(),
      };

      await wastePickupsApi.create(pickupData);
      
      toast({
        title: "Success",
        description: "Pickup request created successfully",
      });

      setIsDialogOpen(false);
      setFormData({
        pickup_address: '',
        waste_type: 'DOMESTIC',
        notes: '',
        scheduled_date: '',
      });
      setSelectedDate(undefined);
      fetchPickups();
    } catch (error) {
      console.error('Failed to create pickup:', error);
      toast({
        title: "Error",
        description: "Failed to create pickup request",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="secondary" className="bg-warning/10 text-warning border-warning/20">
          <Clock className="w-3 h-3 mr-1" />
          Pending
        </Badge>;
      case 'COMPLETED':
        return <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
          <CheckCircle className="w-3 h-3 mr-1" />
          Completed
        </Badge>;
      case 'MISSED':
        return <Badge variant="destructive">
          <AlertCircle className="w-3 h-3 mr-1" />
          Missed
        </Badge>;
      default:
        return null;
    }
  };

  const getWasteTypeBadge = (type: string) => {
    const colors = {
      DOMESTIC: 'bg-blue-100 text-blue-800 border-blue-200',
      COMMERCIAL: 'bg-purple-100 text-purple-800 border-purple-200',
      HAZARDOUS: 'bg-red-100 text-red-800 border-red-200',
      RECYCLABLE: 'bg-green-100 text-green-800 border-green-200',
    };
    
    return (
      <Badge variant="outline" className={colors[type as keyof typeof colors] || ''}>
        {type}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div className="w-48 h-8 bg-muted rounded animate-pulse" />
          <div className="w-32 h-10 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="shadow-card">
              <CardHeader>
                <div className="w-32 h-5 bg-muted rounded animate-pulse" />
                <div className="w-24 h-4 bg-muted rounded animate-pulse" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="w-full h-4 bg-muted rounded animate-pulse" />
                <div className="w-3/4 h-4 bg-muted rounded animate-pulse" />
                <div className="flex gap-2">
                  <div className="w-16 h-6 bg-muted rounded animate-pulse" />
                  <div className="w-20 h-6 bg-muted rounded animate-pulse" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Pickup Requests</h1>
          <p className="text-muted-foreground">
            Manage waste pickup requests and schedules
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary shadow-eco hover:shadow-eco/50 transition-all">
              <Plus className="w-4 h-4 mr-2" />
              New Pickup Request
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Pickup Request</DialogTitle>
              <DialogDescription>
                Schedule a new waste pickup for your location.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pickup_address">Pickup Address</Label>
                <Input
                  id="pickup_address"
                  value={formData.pickup_address}
                  onChange={(e) => setFormData({...formData, pickup_address: e.target.value})}
                  placeholder="Enter pickup address"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="waste_type">Waste Type</Label>
                <Select 
                  value={formData.waste_type} 
                  onValueChange={(value: any) => setFormData({...formData, waste_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select waste type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DOMESTIC">Domestic</SelectItem>
                    <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                    <SelectItem value="HAZARDOUS">Hazardous</SelectItem>
                    <SelectItem value="RECYCLABLE">Recyclable</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Scheduled Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Add any special instructions or notes"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1 bg-gradient-primary">
                  Create Request
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pickups Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {pickups.length > 0 ? (
          pickups.map((pickup) => (
            <Card key={pickup.id} className="shadow-card hover:shadow-eco transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Trash2 className="w-5 h-5 text-primary" />
                    Pickup #{pickup.id}
                  </CardTitle>
                  {getStatusBadge(pickup.status)}
                </div>
                <CardDescription className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {pickup.client.first_name} {pickup.client.last_name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <p className="text-sm text-foreground">{pickup.pickup_address}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                  <p className="text-sm text-foreground">
                    {new Date(pickup.scheduled_date).toLocaleDateString()} at{' '}
                    {new Date(pickup.scheduled_date).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                {pickup.notes && (
                  <div className="text-sm text-muted-foreground bg-eco-light p-2 rounded">
                    <strong>Notes:</strong> {pickup.notes}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  {getWasteTypeBadge(pickup.waste_type)}
                  {pickup.assigned_staff && (
                    <Badge variant="outline" className="bg-eco-light">
                      Assigned to {pickup.assigned_staff.first_name}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <Card className="shadow-card">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Trash2 className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pickup requests yet</h3>
                <p className="text-muted-foreground text-center mb-6">
                  Start by creating your first waste pickup request
                </p>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-primary">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Pickup Request
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default PickupsPage;