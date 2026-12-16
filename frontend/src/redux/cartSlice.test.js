import cartReducer, { updateQuantity } from './cartSlice';

describe('cart quantity updates', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('sets the requested quantity instead of adding it to the existing quantity', () => {
    const state = {
      cartItems: [{ productId: 'product-1', qty: 2 }],
    };

    const updatedState = cartReducer(
      state,
      updateQuantity({ id: 'product-1', qty: 3 })
    );

    expect(updatedState.cartItems[0].qty).toBe(3);
  });
});
