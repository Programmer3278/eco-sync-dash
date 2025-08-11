import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, DollarSign, CreditCard, Upload, CheckCircle, Clock, ExternalLink } from 'lucide-react';
import { paymentsApi } from '@/services/api';
import type { Payment } from '@/types/api';
import { useToast } from '@/hooks/use-toast';

export const PaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const [onlineFormData, setOnlineFormData] = useState({
    email: '',
    amount: '',
  });

  const [cashFormData, setCashFormData] = useState({
    amount: '',
    receipt_image: null as File | null,
  });

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await paymentsApi.getAll();
      setPayments(response.data);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
      toast({
        title: "Error",
        description: "Failed to fetch payments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleOnlinePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsProcessing(true);
      const response = await paymentsApi.initiate({
        email: onlineFormData.email,
        amount: onlineFormData.amount,
      });

      // Redirect to Paystack payment page
      window.open(response.data.authorization_url, '_blank');
      
      toast({
        title: "Payment Initiated",
        description: "Redirecting to payment gateway...",
      });

      setIsDialogOpen(false);
      setOnlineFormData({ email: '', amount: '' });
    } catch (error) {
      console.error('Failed to initiate payment:', error);
      toast({
        title: "Error",
        description: "Failed to initiate payment",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCashPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cashFormData.receipt_image) {
      toast({
        title: "Error",
        description: "Please upload a receipt image",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsProcessing(true);
      await paymentsApi.submitCash({
        amount: cashFormData.amount,
        receipt_image: cashFormData.receipt_image,
      });
      
      toast({
        title: "Success",
        description: "Cash payment submitted for confirmation",
      });

      setIsDialogOpen(false);
      setCashFormData({ amount: '', receipt_image: null });
      fetchPayments();
    } catch (error) {
      console.error('Failed to submit cash payment:', error);
      toast({
        title: "Error",
        description: "Failed to submit cash payment",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCashFormData({ ...cashFormData, receipt_image: file });
    }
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
                <div className="w-16 h-6 bg-muted rounded animate-pulse" />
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
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Payments</h1>
          <p className="text-muted-foreground">
            Track and manage payment transactions
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary shadow-eco hover:shadow-eco/50 transition-all">
              <Plus className="w-4 h-4 mr-2" />
              New Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Make Payment</DialogTitle>
              <DialogDescription>
                Choose your preferred payment method below.
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="online" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="online" className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Online
                </TabsTrigger>
                <TabsTrigger value="cash" className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Cash
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="online" className="space-y-4">
                <form onSubmit={handleOnlinePayment} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={onlineFormData.email}
                      onChange={(e) => setOnlineFormData({...onlineFormData, email: e.target.value})}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount ($)</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={onlineFormData.amount}
                      onChange={(e) => setOnlineFormData({...onlineFormData, amount: e.target.value})}
                      placeholder="Enter amount"
                      required
                    />
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <Button 
                      type="submit" 
                      className="flex-1 bg-gradient-primary"
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Processing...' : 'Pay Online'}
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
              </TabsContent>
              
              <TabsContent value="cash" className="space-y-4">
                <form onSubmit={handleCashPayment} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cash_amount">Amount ($)</Label>
                    <Input
                      id="cash_amount"
                      type="number"
                      step="0.01"
                      value={cashFormData.amount}
                      onChange={(e) => setCashFormData({...cashFormData, amount: e.target.value})}
                      placeholder="Enter amount"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="receipt">Receipt Image</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="receipt"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        required
                      />
                      <Upload className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Upload a photo of your payment receipt
                    </p>
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <Button 
                      type="submit" 
                      className="flex-1 bg-gradient-primary"
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Submitting...' : 'Submit Cash Payment'}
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
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Payments Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {payments.length > 0 ? (
          payments.map((payment) => (
            <Card key={payment.id} className="shadow-card hover:shadow-eco transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Payment #{payment.id}
                  </CardTitle>
                  <Badge 
                    variant={payment.is_confirmed ? "default" : "secondary"}
                    className={payment.is_confirmed 
                      ? "bg-success text-white" 
                      : "bg-warning/10 text-warning border-warning/20"
                    }
                  >
                    {payment.is_confirmed ? (
                      <>
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Confirmed
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </>
                    )}
                  </Badge>
                </div>
                <CardDescription>
                  {payment.client.first_name} {payment.client.last_name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Amount:</span>
                  <span className="text-lg font-bold text-primary">${payment.amount}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Method:</span>
                  <Badge variant="outline" className="bg-eco-light">
                    {payment.payment_method === 'ONLINE' ? (
                      <>
                        <CreditCard className="w-3 h-3 mr-1" />
                        Online
                      </>
                    ) : (
                      <>
                        <DollarSign className="w-3 h-3 mr-1" />
                        Cash
                      </>
                    )}
                  </Badge>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Date:</span>
                  <span className="text-sm">
                    {new Date(payment.date_paid).toLocaleDateString()}
                  </span>
                </div>

                {payment.transaction_ref && (
                  <div className="text-xs text-muted-foreground bg-eco-light p-2 rounded">
                    <strong>Reference:</strong> {payment.transaction_ref}
                  </div>
                )}

                {payment.receipt_image && (
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => window.open(payment.receipt_image, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View Receipt
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <Card className="shadow-card">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <DollarSign className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No payments yet</h3>
                <p className="text-muted-foreground text-center mb-6">
                  Start by making your first payment
                </p>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-primary">
                      <Plus className="w-4 h-4 mr-2" />
                      Make Payment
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

export default PaymentsPage;