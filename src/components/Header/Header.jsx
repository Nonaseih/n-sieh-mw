import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { FiHeart, FiChevronDown, FiTag, FiGrid, FiShoppingBag, FiBriefcase, FiUser } from "react-icons/fi";

import CartBottomSheet from "../cart/CartBottomSheet";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

export default function Header() {
    const [compact, setCompact] = useState(false);

    useEffect(() => {
      let lastScrollY = window.scrollY;
      const handleScroll = () => {
        const currentScrollY = window.scrollY;
        if (currentScrollY > 60 && currentScrollY > lastScrollY) {
          setCompact(true);
        } else if (currentScrollY < lastScrollY || currentScrollY < 30) {
          setCompact(false);
        }
        lastScrollY = currentScrollY;
      };
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }, []);
  const { user, logout, isAuthenticated } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userRef = useRef(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [logoSlide, setLogoSlide] = useState(false);

  const shopRef = useRef(null);
  const navigate = useNavigate();

  const { items, hideBadge: hideCartBadge, showBadge: showCartBadge } = useCart();
  const { wish, hideBadge: hideWishBadge, showBadge: showWishBadge } = useWishlist();

  // Quick shop category links
  const shopLinks = [
    { to: "/shop?cat=dresses",     label: "Dresses",     icon: <FiTag /> },
    { to: "/shop?cat=tops",        label: "Tops",        icon: <FiGrid /> },
    { to: "/shop?cat=bags",        label: "Bags",        icon: <FiBriefcase /> },
    { to: "/shop?cat=accessories", label: "Accessories", icon: <FiHeart /> },
    { to: "/shop?cat=skirts",      label: "Skirts",      icon: <FiTag /> },
    { to: "/shop?cat=shirts",      label: "Shirts",      icon: <FiGrid /> },
    { to: "/shop?cat=all",         label: "All Fashion", icon: <FiShoppingBag /> },
  ];

  const navItems = [
    { to: "/",      label: "Home" },
    { to: "/about", label: "About" },
    { to: "/blog",  label: "Blog" },
    { to: "/contact", label: "Contact" },
    { to: "/faq",   label: "FAQ" },
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (shopOpen && shopRef.current && !shopRef.current.contains(e.target)) {
        setShopOpen(false);
      }
      if (userDropdownOpen && userRef.current && !userRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [shopOpen, userDropdownOpen]);

  const handleCartOpen = () => {
    setCartOpen(true);
    hideCartBadge();
  };

  const handleWishlistClick = () => {
    hideWishBadge();
    navigate("/wishlist");
  };

  const handleStoreClick = (e) => {
    e.preventDefault();
    setLogoSlide(true);

    // Match CSS transition duration (600ms)
    setTimeout(() => {
      setLogoSlide(false);
      navigate("/shop?cat=all");
    }, 600);
  };

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full bg-white/80 backdrop-blur border-b border-gray-200 shadow-sm transition-all duration-500`}
      style={{ height: compact ? 64 : 120 }}
    >
      <div className="mx-auto max-w-6xl px-6 flex flex-col" style={{ height: '100%' }}>
        {/* Top row: scroll-responsive */}
        {!compact ? (
          <>
            <div className="flex h-20 items-center justify-between">
              {/* Wishlist icon left */}
              <div className="flex-1 flex justify-start">
                <button
                  type="button"
                  onClick={handleWishlistClick}
                  className="relative text-gray-400 hover:text-black"
                  aria-label="Wishlist"
                >
                  <FiHeart size={22} />
                  {showWishBadge && wish?.length > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full bg-pink-500" />
                  )}
                </button>
              </div>
              {/* Logo center */}
              <div className="flex-1 flex flex-col items-center justify-center select-none">
                <span className="block text-3xl font-serif tracking-widest font-bold text-black">MW</span>
                <span className="block text-xs font-light text-gray-500 mt-1">luxury itself</span>
              </div>
              <div className="flex-1 flex justify-end gap-5 items-center">
                <button
                  type="button"
                  onClick={handleCartOpen}
                  className="relative text-gray-400 hover:text-black"
                  aria-label="Shopping Cart"
                >
                  <HiOutlineShoppingBag size={24} />
                  {showCartBadge && items?.length > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-xs font-semibold text-white">
                      {items.length}
                    </span>
                  )}
                </button>
                {/* User icon dropdown */}
                <div className="relative" ref={userRef}>
                  <button
                    type="button"
                    className="text-gray-400 hover:text-black p-1 rounded-full border border-transparent hover:border-gray-300 transition"
                    aria-label="User menu"
                    onClick={() => setUserDropdownOpen((prev) => !prev)}
                  >
                    <FiUser size={22} />
                  </button>
                  <div
                    className={`absolute right-0 top-full z-50 mt-2 w-44 rounded-xl border border-gray-100 bg-white py-2 shadow-xl transition-all duration-300 ${
                      userDropdownOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
                    }`}
                  >
                    {isAuthenticated ? (
                      <div className="flex flex-col gap-2 px-4 py-2">
                        <span className="text-sm text-gray-700">{user?.name || "User"}</span>
                        {user?.role === "admin" && (
                          <Link to="/admin" className="text-xs text-blue-600 hover:text-blue-800">Admin</Link>
                        )}
                        <button className="text-xs text-gray-500 hover:text-black text-left" onClick={logout}>Logout</button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 px-4 py-2">
                        <Link to="/login" className="text-xs text-gray-500 hover:text-black">Login</Link>
                        <Link to="/register" className="text-xs text-gray-500 hover:text-black">Signup</Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {/* Navigation row below logo */}
            <nav className="flex items-center justify-center gap-6 h-10 mt-2 text-base font-medium text-gray-500 font-['Playfair_Display',serif]">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-lg px-2 py-1 transition hover:text-black/80"
                >
                  {item.label}
                </Link>
              ))}
              {/* Shop dropdown */}
              <div className="relative" ref={shopRef}>
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-2 py-1 transition hover:text-black/80"
                  onClick={() => setShopOpen((prev) => !prev)}
                  aria-expanded={shopOpen}
                  aria-label="Shop categories"
                >
                  Shop
                  <FiChevronDown size={16} />
                </button>
                <div
                  className={`absolute left-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl transition-all duration-300 ${
                    shopOpen
                      ? "pointer-events-auto translate-y-0 opacity-100"
                      : "pointer-events-none -translate-y-2 opacity-0"
                  }`}
                >
                  {shopLinks.map((link) => (
                    <div
                      key={link.label}
                      className="flex items-center gap-3 px-5 py-2 text-base transition hover:bg-gray-100 font-['Playfair_Display',serif] cursor-pointer"
                      onClick={() => {
                        setShopOpen(false);
                        const category = link.label === "All Fashion" ? "All" : link.label;
                        window.location.href = `/shop?category=${encodeURIComponent(category)}`;
                      }}
                    >
                      <span className="text-gray-500">{link.icon}</span>
                      {link.label}
                    </div>
                  ))}
                </div>
              </div>
            </nav>
          </>
        ) : (
          <div className="flex h-14 items-center justify-between transition-all duration-500">
            {/* Login/Signup text left */}
            <div className="flex-1 flex justify-start items-center gap-4">
              {!isAuthenticated && (
                <>
                  <Link to="/login" className="text-sm text-gray-700 hover:text-black">Login</Link>
                  <Link to="/register" className="text-sm text-gray-700 hover:text-black">Signup</Link>
                </>
              )}
            </div>
            {/* Logo center */}
            <div className="flex-1 flex flex-col items-center justify-center select-none">
              <span className="block text-xl font-serif tracking-widest font-bold text-black cursor-pointer" onClick={() => navigate("/")}>MW</span>
            </div>
            {/* Wishlist and Cart text right */}
            <div className="flex-1 flex justify-end items-center gap-4">
              <Link to="/wishlist" className="text-sm text-gray-700 hover:text-black">Wishlist</Link>
              <Link to="/cart" className="text-sm text-gray-700 hover:text-black">Cart</Link>
            </div>
          </div>
        )}
      </div>
      <CartBottomSheet open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}

// Remove any duplicate hook/variable declarations below this line (if present)