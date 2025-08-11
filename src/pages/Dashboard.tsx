import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Trash2, 
  DollarSign, 
  Users, 
  MessageSquare, 
  TrendingUp,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { wastePickupsApi, paymentsApi, usersApi, messagesApi } from '@/services/api';
import type { WastePickup, Payment, User, Message } from '@/types/api';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalPickups: 0,
    pendingPickups: 0,
    completedPickups: 0,
    totalPayments: 0,
    confirmedPayments: 0,
    totalUsers: 0,
    totalMessages: 0,
  });

  const [recentPickups, setRecentPickups] = useState<WastePickup[]>([]);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data
        const [pickupsRes, paymentsRes, usersRes, messagesRes] = await Promise.all([
          wastePickupsApi.getAll(),
          paymentsApi.getAll(),
          usersApi.getAll(),
          messagesApi.getAll(),
        ]);

        const pickups = pickupsRes.data;
        const payments = paymentsRes.data;
        const users = usersRes.data;
        const messages = messagesRes.data;

        // Calculate stats
        setStats({
          totalPickups: pickups.length,
          pendingPickups: pickups.filter(p => p.status === 'PENDING').length,
          completedPickups: pickups.filter(p => p.status === 'COMPLETED').length,
          totalPayments: payments.length,
          confirmedPayments: payments.filter(p => p.is_confirmed).length,
          totalUsers: users.length,
          totalMessages: messages.length,
        });

        // Set recent data (last 5 items)
        setRecentPickups(pickups.slice(0, 5));
        setRecentPayments(payments.slice(0, 5));

      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="w-20 h-4 bg-muted rounded animate-pulse" />
                <div className="w-8 h-8 bg-muted rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="w-16 h-8 bg-muted rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to your EcoSync waste management dashboard
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-card hover:shadow-eco transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pickups</CardTitle>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.totalPickups}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingPickups} pending
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-eco transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payments</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.totalPayments}</div>
            <p className="text-xs text-muted-foreground">
              {stats.confirmedPayments} confirmed
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-eco transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Active users
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-eco transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.totalMessages}</div>
            <p className="text-xs text-muted-foreground">
              Total conversations
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-primary" />
              Recent Pickup Requests
            </CardTitle>
            <CardDescription>
              Latest waste pickup requests in the system
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentPickups.length > 0 ? (
              recentPickups.map((pickup) => (
                <div key={pickup.id} className="flex items-center justify-between p-3 bg-eco-light rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">
                      {pickup.client.first_name} {pickup.client.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {pickup.pickup_address}
                    </p>
                    <div className="flex gap-2 mt-1">
                      {getWasteTypeBadge(pickup.waste_type)}
                      {getStatusBadge(pickup.status)}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      {new Date(pickup.scheduled_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No pickup requests yet
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              Recent Payments
            </CardTitle>
            <CardDescription>
              Latest payment transactions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentPayments.length > 0 ? (
              recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 bg-eco-light rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">
                      {payment.client.first_name} {payment.client.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {payment.payment_method} Payment
                    </p>
                    <Badge 
                      variant={payment.is_confirmed ? "default" : "secondary"}
                      className={payment.is_confirmed ? "bg-success text-white" : ""}
                    >
                      {payment.is_confirmed ? 'Confirmed' : 'Pending'}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-primary">
                      ${payment.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(payment.date_paid).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No payments yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;