import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, ShoppingBag, Heart, User } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { useAuthStore } from '../../store/authStore';

export const MobileNavigation: React.FC = () => {
  const pathname = usePathname();
  const { getTotalItems } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { isAuthenticated, setAuthModalOpen } = useAuthStore();

  const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Search', href: '/products', icon: Search },
    { name: 'Cart', href: '/cart', icon: ShoppingBag, badge: getTotalItems() },
    { name: 'Wishlist', href: '/dashboard/wishlist', icon: Heart, badge: wishlistItems.length },
    { name: 'Account', href: isAuthenticated ? '/dashboard' : '#', icon: User },
  ];

  const handleAccountClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      setAuthModalOpen(true);
    }
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 z-40">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={item.name === 'Account' ? handleAccountClick : undefined}
              className={`flex flex-col items-center py-2 px-3 min-w-0 flex-1 relative transition-colors duration-300 ${
                isActive
                  ? 'text-gold-600'
                  : 'text-neutral-600 hover:text-gold-600'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gold-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-xs mt-1 font-medium">{item.name}</span>
              {isActive && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gold-600 rounded-full"></div>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};