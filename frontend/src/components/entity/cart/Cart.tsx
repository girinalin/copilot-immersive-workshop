import { Link } from 'react-router-dom';
import { useCart } from '../../../context/CartContext';
import { useTheme } from '../../../context/ThemeContext';

export default function Cart() {
  const { items, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = useCart();
  const { darkMode } = useTheme();

  if (items.length === 0) {
    return (
      <div
        className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 pb-16 px-4 transition-colors duration-300`}
      >
        <div className="max-w-4xl mx-auto text-center py-16">
          <svg
            className="mx-auto h-24 w-24 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"
            />
          </svg>
          <h2 className={`mt-6 text-3xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'}`}>
            Your Cart is Empty
          </h2>
          <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Looks like you haven't added any products yet.
          </p>
          <div className="mt-8">
            <Link
              to="/products"
              className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-md font-medium transition-colors"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 pb-16 px-4 transition-colors duration-300`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'}`}>
            Shopping Cart
          </h1>
          <button
            onClick={clearCart}
            className="text-red-500 hover:text-red-600 px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Empty Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const unitPrice = item.product.discount
                ? item.product.price * (1 - item.product.discount / 100)
                : item.product.price;

              return (
                <div
                  key={item.product.productId}
                  className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-md p-4 transition-colors`}
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={`images/${item.product.imgName}`}
                      alt={item.product.name}
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h3 className={`font-semibold ${darkMode ? 'text-light' : 'text-gray-800'}`}>
                        {item.product.name}
                      </h3>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {item.product.sku}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {item.product.discount ? (
                          <>
                            <span className="text-primary font-bold">${unitPrice.toFixed(2)}</span>
                            <span className={`text-sm line-through ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                              ${item.product.price.toFixed(2)}
                            </span>
                          </>
                        ) : (
                          <span className="text-primary font-bold">${item.product.price.toFixed(2)}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button
                        onClick={() => removeFromCart(item.product.productId)}
                        className="text-red-500 hover:text-red-600 p-1 transition-colors"
                        aria-label={`Remove ${item.product.name} from cart`}
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.product.productId, item.quantity - 1)}
                        className={`${
                          darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } w-8 h-8 rounded-md flex items-center justify-center font-bold transition-colors`}
                        aria-label={`Decrease quantity of ${item.product.name}`}
                      >
                        -
                      </button>
                      <span className={`w-12 text-center font-medium ${darkMode ? 'text-light' : 'text-gray-800'}`}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.productId, item.quantity + 1)}
                        className={`${
                          darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } w-8 h-8 rounded-md flex items-center justify-center font-bold transition-colors`}
                        aria-label={`Increase quantity of ${item.product.name}`}
                      >
                        +
                      </button>
                    </div>
                    <span className={`font-bold ${darkMode ? 'text-light' : 'text-gray-800'}`}>
                      ${(unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-md p-6 sticky top-24`}>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-light' : 'text-gray-800'}`}>
                Order Summary
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Items</span>
                  <span className={darkMode ? 'text-light' : 'text-gray-800'}>{totalItems}</span>
                </div>
                <div className="flex justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Subtotal</span>
                  <span className={darkMode ? 'text-light' : 'text-gray-800'}>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Shipping</span>
                  <span className="text-green-500">Free</span>
                </div>
                <hr className={darkMode ? 'border-gray-700' : 'border-gray-200'} />
                <div className="flex justify-between font-bold text-lg">
                  <span className={darkMode ? 'text-light' : 'text-gray-800'}>Total</span>
                  <span className="text-primary">${totalPrice.toFixed(2)}</span>
                </div>
              </div>
              <button className="w-full mt-6 bg-primary hover:bg-accent text-white py-3 rounded-md font-medium transition-colors">
                Proceed to Checkout
              </button>
              <Link
                to="/products"
                className={`block text-center mt-4 text-sm ${darkMode ? 'text-gray-400 hover:text-primary' : 'text-gray-600 hover:text-primary'} transition-colors`}
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
