import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { orderService } from '@/services/orderService';
import { User, MapPin, ShoppingBag, Heart, Settings, LogOut, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AccountPage = () => {
  const { customer, logout } = useAuth();
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [orders, setOrders] = React.useState([]);
  const [loadingOrders, setLoadingOrders] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState(null);

  const handleCancelOrder = async (orderId) => {
    try {
      await orderService.cancel(orderId);
      setOrders((prev) => prev.map((o) =>
        o._id === orderId ? { ...o, status: 'cancelled' } : o
      ));
      setConfirmDeleteId(null);
      toast.success('Order cancelled successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  React.useEffect(() => {
    if (activeTab === 'orders') {
      setLoadingOrders(true);
      orderService.getAll()
        .then((data) => setOrders(data))
        .catch(() => toast.error('Failed to load orders'))
        .finally(() => setLoadingOrders(false));
    }
  }, [activeTab]);

  if (!customer) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">Please Login</h1>
        <p className="text-muted-foreground mb-6">
          You need to login to access your account
        </p>
        <Link to="/login">
          <Button>Login Now</Button>
        </Link>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'orders':
        return (
          <Card>
            <CardHeader>
              <CardTitle>My Orders</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingOrders ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="border rounded-lg p-4">
                      {/* Confirm cancel banner */}
                      {confirmDeleteId === order._id && (
                        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 text-red-700">
                            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                            <p className="text-sm font-medium">Cancel order <strong>{order.orderNumber}</strong>? This cannot be undone.</p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Keep
                            </Button>
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => handleCancelOrder(order._id)}
                            >
                              Yes, Cancel
                            </Button>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{order.orderNumber}</p>
                          <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('en-GB')}</p>
                          <p className="text-sm">{order.items?.length || 0} items</p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-2">
                          <p className="font-bold">৳{order.total}</p>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold 
                            ${order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                              'bg-blue-100 text-blue-800'}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                          {order.status !== 'delivered' && order.status !== 'cancelled' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 gap-1"
                              onClick={() => setConfirmDeleteId(order._id)}
                            >
                              <Trash2 className="w-3 h-3" />
                              Cancel Order
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground/30 mb-2" />
                  <p>No orders found</p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'addresses':
        return (
          <Card>
            <CardHeader flex justify-between>
              <CardTitle>Saved Addresses</CardTitle>
              <Button size="sm" variant="outline">Add New</Button>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg p-4 relative">
                <div className="absolute top-4 right-4 text-xs bg-primary/10 text-primary px-2 py-1 rounded">Default</div>
                <p className="font-semibold">{customer.name}</p>
                <p className="text-sm text-muted-foreground mt-1">{customer.address || 'No address saved'}</p>
                <p className="text-sm text-muted-foreground">{customer.phone}</p>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm">Edit</Button>
                  <Button variant="ghost" size="sm" className="text-destructive">Delete</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      case 'dashboard':
      default:
        return (
          <Card>
            <CardHeader>
              <CardTitle>Account Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Name</p>
                      <p className="font-medium">{customer.name}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Email</p>
                      <p className="font-medium">{customer.email}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Phone</p>
                      <p className="font-medium">{customer.phone || 'Not provided'}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Quick Stats</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="pt-6 text-center">
                        <p className="text-2xl font-bold text-primary">{orders.length}</p>
                        <p className="text-sm text-muted-foreground">Total Orders</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6 text-center">
                        <p className="text-2xl font-bold text-primary">0</p>
                        <p className="text-sm text-muted-foreground">Wishlist</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6 text-center">
                        <p className="text-2xl font-bold text-primary">1</p>
                        <p className="text-sm text-muted-foreground">Addresses</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Account</h1>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Sidebar */}
          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{customer.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{customer.email}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                <Button
                  variant={activeTab === 'dashboard' ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveTab('dashboard')}
                >
                  <User className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
                <Button
                  variant={activeTab === 'orders' ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveTab('orders')}
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  My Orders
                </Button>
                <Button
                  variant={activeTab === 'addresses' ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveTab('addresses')}
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  Addresses
                </Button>
                <Button
                  variant={activeTab === 'wishlist' ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveTab('wishlist')}
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Wishlist
                </Button>
                <Button
                  variant={activeTab === 'settings' ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveTab('settings')}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
                <div className="pt-2 mt-2 border-t">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={logout}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
