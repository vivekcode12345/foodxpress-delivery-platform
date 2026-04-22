# Food Delivery System - Feature Implementation Plan

## Feature 1: Cross-Restaurant Cart System
**Goal**: Allow users to add items from multiple restaurants in one cart

### Changes Required:
1. **Frontend (menu.js)**
   - Remove the "Clear cart and continue?" prompt when adding items from different restaurants
   - Allow users to add items from any restaurant without restriction

2. **Frontend (cart.js)**
   - Update `placeOrder()` to handle multiple restaurants
   - Group items by restaurant_id when sending to backend
   - Create multiple orders (one per restaurant) if needed

3. **Backend (orderController.js)**
   - Update to accept items from multiple restaurants in a single order OR
   - Create multiple orders automatically if restaurants differ

### User Flow:
- User adds items from Restaurant A
- User adds items from Restaurant B
- Cart shows items from both restaurants
- On checkout, single order created with items from multiple restaurants OR multiple orders created (one per restaurant)

---

## Feature 2: Complete Order-Payment-Delivery Workflow
**Goal**: Orders placed by users automatically show in admin dashboard for approval and delivery tracking

### Current Status:
✅ User can place orders
✅ Admin can see orders and approve/cancel
✅ Payment processing exists

### Changes Required:
1. **Frontend (cart.js)**
   - Ensure payment is processed before order confirmation
   - Show order confirmation with order ID

2. **Frontend (orders.js)**
   - Display user's orders with status (Placed, Approved, Preparing, Out for Delivery, Delivered, Cancelled)
   - Real-time status updates

3. **Backend**
   - Verify order creation captures all items
   - Verify payment linking with orders works

### Admin Flow:
- Admin sees new orders in /pages/admin.html
- Admin clicks "Approve" → status changes to "Approved"
- Admin clicks "Mark as Preparing" → status becomes "Preparing"
- Admin clicks "Out for Delivery" → status becomes "Out for Delivery"
- Admin clicks "Deliver" → status becomes "Delivered"
- User sees status update in /pages/orders.html in real-time

---

## Feature 3: Price Filter for Restaurants
**Goal**: Users can filter restaurants by price range

### Changes Required:
1. **Frontend (index.html)**
   - Add price range filter UI (min and max price inputs)
   - Show price filter in sidebar

2. **Frontend (index.js)**
   - Add `renderRestaurantsByPriceFilter()` function
   - Filter restaurants based on average menu item prices
   - Update on filter change

### User Flow:
- User opens home page
- User sees "Filter by Price" with Min and Max inputs
- User enters: Min = 100, Max = 300
- Only restaurants with average menu price between 100-300 show
- Filter updates in real-time

---

## Implementation Order:
1. ✅ Fix cross-restaurant cart (allow multiple restaurants)
2. ✅ Update order placement to handle multiple restaurants
3. ✅ Verify admin order approval workflow
4. ✅ Add price filter UI and logic
