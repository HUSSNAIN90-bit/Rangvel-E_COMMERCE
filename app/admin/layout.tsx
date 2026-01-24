import { AdminLayout } from "../ui/admin/AdminLayout";
import { ProductsProvider } from "../lib/contexts/admin/ProductsContext";
import { OrdersProvider } from "../lib/contexts/admin/OrdersContext";
import { isAdminLogin } from "../lib/services/admin/adminHandling";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const fetch = async () => {
    try {
      await isAdminLogin();
      
    } catch (error) {}
  };
  fetch();

  return (
    <AdminLayout>
      <OrdersProvider>
        <ProductsProvider>{children}</ProductsProvider>
      </OrdersProvider>
    </AdminLayout>
  );
}
