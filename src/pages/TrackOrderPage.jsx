import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const TrackOrderPage = () => {
  const [orderId, setOrderId] = useState('');
  const [orderData, setOrderData] = useState(null);

  const handleTrackOrder = (e) => {
    e.preventDefault();
    if (!orderId) return;

    // specific mock ID simulation
    if (orderId.length > 5) {
      setOrderData({
        id: orderId,
        status: 'Processing',
        date: new Date().toLocaleDateString(),
        timeline: [
          { status: 'Order Placed', date: 'Just now', completed: true },
          { status: 'Processing', date: 'In progress', completed: true },
          { status: 'Shipped', date: 'Pending', completed: false },
          { status: 'Delivered', date: 'Pending', completed: false },
        ]
      });
    } else {
      setOrderData(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
            <p className="text-muted-foreground">
              Enter your order ID to track your delivery
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleTrackOrder} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Order ID
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="Enter your order ID (e.g., SH16123456781)"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      required
                    />
                    <Button type="submit">
                      <Search className="w-4 h-4 mr-2" />
                      Track
                    </Button>
                  </div>
                </div>
              </form>

              {orderData ? (
                <div className="mt-6 space-y-4">
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-4">Order Status</h3>
                    {/* Order timeline will go here */}
                    <div className="space-y-4">
                      {orderData.timeline.map((step, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm
                            ${step.completed ? 'bg-primary' : 'bg-gray-200 text-gray-400'}`}>
                            {step.completed ? '✓' : index + 1}
                          </div>
                          <div>
                            <p className={`font-medium ${step.completed ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {step.status}
                            </p>
                            <p className="text-xs text-muted-foreground">{step.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 text-center text-muted-foreground">
                  <p className="text-sm">
                    You can find your order ID in the confirmation email or your account orders page
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TrackOrderPage;
