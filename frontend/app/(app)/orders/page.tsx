import Card from "@/components/Card";

const orders = [
  {
    id: "ORD-001",
    buyer: "Sharma Traders",
    quantity: 300,
    price: 40,
    status: "Pending",
  },
];

export default function OrdersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Orders</h1>

      <Card title="Your Orders">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-3 py-2 text-left">Order ID</th>
              <th className="px-3 py-2 text-left">Buyer</th>
              <th className="px-3 py-2 text-left">Qty (kg)</th>
              <th className="px-3 py-2 text-left">Price (₹/kg)</th>
              <th className="px-3 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b last:border-0">
                <td className="px-3 py-2">{o.id}</td>
                <td className="px-3 py-2">{o.buyer}</td>
                <td className="px-3 py-2">{o.quantity}</td>
                <td className="px-3 py-2">₹{o.price}</td>
                <td className="px-3 py-2">{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}