
import './index.css';
import { useState, useEffect } from 'react';

// ============================================
// MENU FOOD ITEMS
// ============================================

const menuData = {
  'Welcome Drinks': [
    'Fresh Lime Soda', 'Sweet Lassi', 'Buttermilk', 'Mango Juice',
    'Watermelon Juice', 'Badam Milk', 'Rose Milk', 'Mocktail',
  ],
  Soups: [
    'Tomato Soup', 'Sweet Corn Soup', 'Hot and Sour Soup',
    'Manchow Soup', 'Cream of Mushroom Soup',
  ],
  'Starters - Veg': [
    'Paneer Tikka', 'Veg Manchurian', 'Hara Bhara Kabab',
    'Baby Corn Fry', 'Crispy Corn', 'Gobi 65', 'Veg Spring Rolls',
  ],
  'Starters - Non Veg': [
    'Chicken 65', 'Chicken Tikka', 'Chicken Lollipop',
    'Apollo Fish', 'Pepper Chicken', 'Mutton Seekh Kabab',
  ],
  Salads: ['Green Salad', 'Russian Salad', 'Fruit Salad', 'Sprouts Salad'],
  'Main Course - Veg': [
    'Paneer Butter Masala', 'Kadai Paneer', 'Mixed Veg Curry',
    'Dal Tadka', 'Dal Makhani', 'Chana Masala', 'Aloo Fry',
  ],
  'Main Course - Non Veg': [
    'Butter Chicken', 'Chicken Curry', 'Chicken Masala',
    'Mutton Curry', 'Fish Curry',
  ],
  'Rice & Biryani': [
    'Plain Rice', 'Jeera Rice', 'Veg Biryani',
    'Chicken Biryani', 'Mutton Biryani', 'Bagara Rice',
  ],
  Breads: [
    'Butter Naan', 'Plain Naan', 'Tandoori Roti',
    'Chapati', 'Rumali Roti', 'Paratha',
  ],
  Snacks: [
    'Samosa', 'Mirchi Bajji', 'Punugulu',
    'Onion Pakoda', 'Veg Cutlet',
  ],
  'Live Counters': [
    'Dosa Counter', 'Pani Puri Counter', 'Pasta Counter',
    'Chaat Counter', 'Ice Cream Counter',
  ],
  Desserts: [
    'Gulab Jamun', 'Double Ka Meetha', 'Qubani Ka Meetha',
    'Fruit Custard', 'Ice Cream', 'Brownie', 'Rasmalai',
  ],
  'Pickles & Chutneys': [
    'Mango Pickle', 'Tomato Chutney',
    'Mint Chutney', 'Coconut Chutney',
  ],
};

// ============================================
// INITIAL BOOKINGS
// ============================================

const initialBookings = [
  {
    id: 1, name: 'Rahul Sharma', phone: '9876543210',
    event: 'Wedding', date: '2026-11-28', guests: 500,
    venue: 'Hyderabad', status: 'Confirmed',
    meal: 'Dinner', menuItems: [],
  },
  {
    id: 2, name: 'Priya Reddy', phone: '9876543211',
    event: 'Birthday Party', date: '2026-11-30', guests: 150,
    venue: 'Hyderabad', status: 'Pending',
    meal: 'Lunch', menuItems: [],
  },
  {
    id: 3, name: 'Arjun Rao', phone: '9876543212',
    event: 'Corporate Event', date: '2026-12-02', guests: 300,
    venue: 'Hyderabad', status: 'Confirmed',
    meal: 'Lunch', menuItems: [],
  },
  {
    id: 4, name: 'Sneha Verma', phone: '9876543213',
    event: 'Engagement', date: '2026-12-05', guests: 250,
    venue: 'Hyderabad', status: 'Confirmed',
    meal: 'Dinner', menuItems: [],
  },
];

const emptyForm = {
  name: '',
  phone: '',
  event: '',
  date: '',
  guests: '',
  venue: '',
  meal: 'Lunch',
  status: 'Confirmed',
};

const pages = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'Bookings', icon: '▣' },
  { name: 'Pending Bookings', icon: '◷' },
  { name: "Today's Events", icon: '▤' },
  { name: 'Upcoming Events', icon: '▥' },
  { name: 'Menus', icon: '☷' },
  { name: 'Customers', icon: '♙' },
  { name: 'Reports', icon: '▤' },
];

// ============================================
// DATE HELPERS
// ============================================

function formatDate(date) {
  if (!date) return '-';

  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Latest event date first.
function sortByNearestDate(bookings) {
  return [...bookings].sort((a, b) => {
    return new Date(b.date) - new Date(a.date);
  });
}

// Search helper
function matchesBooking(booking, searchTerm) {
  const text = String(searchTerm || '').trim().toLowerCase();

  if (!text) return true;

  return [
    booking.name,
    booking.phone,
    booking.event,
    booking.venue,
    booking.meal,
    booking.status,
    booking.date,
    formatDate(booking.date),
    booking.guests,
  ].some((value) =>
    String(value ?? '').toLowerCase().includes(text)
  );
}

// ============================================
// COMMON COMPONENTS
// ============================================

function PageHeading({ title, subtitle, children }) {
  return (
    <div className="page-heading">
      <div className="heading-text">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function StatCard({ title, value, icon, note }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <p>{title}</p>
        <h2>{value}</h2>
        {note && <small>{note}</small>}
      </div>
    </div>
  );
}

// ============================================
// BOOKING TABLE
// ============================================

function BookingTable({
  bookings,
  onEdit,
  onDelete,
  onToggleStatus,
  onViewMenu,
}) {
  if (!bookings.length) {
    return <div className="empty">No bookings found.</div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Phone</th>
            <th>Event</th>
            <th>Date</th>
            <th>Meal</th>
            <th>Guests</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td>
                {onViewMenu ? (
                  <button
                    type="button"
                    onClick={() => onViewMenu(booking)}
                    title={`View ${booking.name}'s booking details`}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      color: '#94743b',
                      fontWeight: '700',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      textUnderlineOffset: '3px',
                      font: 'inherit',
                    }}
                  >
                    {booking.name}
                  </button>
                ) : (
                  <strong>{booking.name}</strong>
                )}
              </td>

              <td>{booking.phone}</td>
              <td>{booking.event}</td>
              <td>{formatDate(booking.date)}</td>
              <td>{booking.meal || '-'}</td>
              <td>{booking.guests}</td>

              <td>
                <button
                  className={`status ${
                    booking.status === 'Confirmed' ? 'confirmed' : 'pending'
                  }`}
                  onClick={() => onToggleStatus(booking.id)}
                  title="Click to change booking status"
                >
                  {booking.status}
                </button>
              </td>

              <td>
                <button
                  className="action edit"
                  onClick={() => onEdit(booking)}
                  title="Edit booking"
                >
                  Edit
                </button>

                <button
                  className="action delete"
                  onClick={() => onDelete(booking.id)}
                  title="Delete booking"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ============================================
// CUSTOMERS PAGE - OUTSIDE APP
// ============================================

function CustomersPage({ customers }) {
  const [customerSearch, setCustomerSearch] = useState('');

  const filteredCustomers = customers.filter((customer) => {
    const text = customerSearch.trim().toLowerCase();

    return (
      String(customer.name || '').toLowerCase().includes(text) ||
      String(customer.phone || '').includes(text) ||
      String(customer.event || '').toLowerCase().includes(text) ||
      String(customer.venue || '').toLowerCase().includes(text)
    );
  });

  return (
    <>
      <PageHeading
        title="Customers"
        subtitle="Your customer information"
      />

      <div className="card">
        <div className="card-head">
          <h3>Customer List</h3>

          <input
            type="search"
            className="search"
            placeholder="Search customers..."
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Phone</th>
                <th>Last Event</th>
                <th>Event Date</th>
                <th>Guests</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.phone}>
                  <td><strong>{customer.name}</strong></td>
                  <td>{customer.phone}</td>
                  <td>{customer.event}</td>
                  <td>{formatDate(customer.date)}</td>
                  <td>{customer.guests}</td>
                  <td>
                    <span
                      className={`status ${
                        customer.status === 'Confirmed'
                          ? 'confirmed'
                          : 'pending'
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filteredCustomers.length && (
            <div className="empty">No customers found.</div>
          )}
        </div>
      </div>
    </>
  );
}

// ============================================
// MAIN APPLICATION
// ============================================

export default function App() {
  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('cateringBookings');

      if (saved) {
        const parsed = JSON.parse(saved);

        return parsed.map((booking) => ({
          ...booking,
          meal: booking.meal || 'Lunch',
          status: booking.status || 'Pending',
          menuItems: booking.menuItems || [],
        }));
      }

      return initialBookings;
    } catch {
      return initialBookings;
    }
  });

  const [activePage, setActivePage] = useState('Dashboard');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showBookingMenuPage, setShowBookingMenuPage] = useState(false);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);

  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [phoneError, setPhoneError] = useState('');

  // Booking menu selection
  const [bookingMenuItems, setBookingMenuItems] = useState([]);
  const [bookingMenuCategory, setBookingMenuCategory] =
    useState('Welcome Drinks');

  // Separate Menu Builder state
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCategory, setSelectedCategory] =
    useState('Welcome Drinks');
  const [customerName, setCustomerName] = useState('');
  const [eventName, setEventName] = useState('Wedding');
  const [menuDate, setMenuDate] = useState('');
  const [menuGenerated, setMenuGenerated] = useState(false);

  useEffect(() => {
    localStorage.setItem('cateringBookings', JSON.stringify(bookings));
  }, [bookings]);

  const today = getTodayDate();

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (b) => b.status === 'Confirmed'
  ).length;

  const pendingBookings = bookings.filter(
    (b) => b.status === 'Pending'
  ).length;

  const totalGuests = bookings.reduce(
    (total, booking) => total + Number(booking.guests || 0),
    0
  );

  const todaysEvents = sortByNearestDate(
    bookings.filter((booking) => booking.date === today)
  );

  const upcomingEvents = sortByNearestDate(
    bookings.filter((booking) => booking.date > today)
  );

  const confirmedList = sortByNearestDate(
    bookings.filter((booking) => booking.status === 'Confirmed')
  );

  const pendingList = sortByNearestDate(
    bookings.filter((booking) => booking.status === 'Pending')
  );

  const customers = Array.from(
    new Map(bookings.map((booking) => [booking.phone, booking])).values()
  );

  const filteredBookings = confirmedList.filter((booking) =>
    matchesBooking(booking, search)
  );

  const filteredPendingBookings = pendingList.filter((booking) =>
    matchesBooking(booking, search)
  );

  // ============================================
  // BOOKING FUNCTIONS
  // ============================================

  function openNewBooking() {
    setForm(emptyForm);
    setEditId(null);
    setPhoneError('');
    setBookingMenuItems([]);
    setBookingMenuCategory('Welcome Drinks');
    setShowBookingMenuPage(false);
    setShowForm(true);
  }

  function openEditBooking(booking) {
    setForm({
      name: booking.name,
      phone: booking.phone,
      event: booking.event,
      date: booking.date,
      guests: booking.guests,
      venue: booking.venue,
      meal: booking.meal || 'Lunch',
      status: booking.status || 'Pending',
    });

    setBookingMenuItems(booking.menuItems || []);
    setBookingMenuCategory('Welcome Drinks');
    setEditId(booking.id);
    setPhoneError('');
    setShowBookingMenuPage(false);
    setShowForm(true);
  }

  function openBookingMenuPage() {
    setShowForm(false);
    setShowBookingMenuPage(true);
  }

  function returnToBooking() {
    setShowBookingMenuPage(false);
    setShowForm(true);
  }

  function toggleBookingMenuItem(item) {
    setBookingMenuItems((prev) =>
      prev.includes(item)
        ? prev.filter((food) => food !== item)
        : [...prev, item]
    );
  }

  function viewBookingDetails(booking) {
    setSelectedBooking(booking);
    setActivePage('Bookings');
    setShowBookingDetails(true);
    setShowBookingMenuPage(false);
    setShowForm(false);
  }

  function backToBookings() {
    setShowBookingDetails(false);
    setSelectedBooking(null);
    setActivePage('Bookings');
  }

  function saveBooking(e) {
    e.preventDefault();

    const phone = form.phone.trim();

    if (!/^\d{10}$/.test(phone)) {
      setPhoneError('Enter exactly 10 digits for the phone number.');
      return;
    }

    if (
      !form.name.trim() ||
      !form.event ||
      !form.date ||
      !form.guests ||
      !form.venue.trim() ||
      !form.meal ||
      !form.status
    ) {
      alert('Please fill in all the fields.');
      return;
    }

    if (editId !== null) {
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === editId
            ? {
                ...booking,
                ...form,
                phone,
                name: form.name.trim(),
                venue: form.venue.trim(),
                guests: Number(form.guests),
                menuItems: [...bookingMenuItems],
              }
            : booking
        )
      );
    } else {
      const newBooking = {
        id: Date.now(),
        ...form,
        name: form.name.trim(),
        phone,
        venue: form.venue.trim(),
        guests: Number(form.guests),
        status: form.status,
        meal: form.meal,
        menuItems: [...bookingMenuItems],
      };

      setBookings((prev) => [newBooking, ...prev]);
    }

    setShowForm(false);
    setShowBookingMenuPage(false);
    setEditId(null);
    setForm(emptyForm);
    setPhoneError('');
    setBookingMenuItems([]);
    setBookingMenuCategory('Welcome Drinks');
  }

  function deleteBooking(id) {
    const booking = bookings.find((b) => b.id === id);
    if (!booking) return;

    const confirmDelete = window.confirm(
      `Delete booking for ${booking.name}?`
    );

    if (!confirmDelete) return;

    setBookings((prev) => prev.filter((b) => b.id !== id));

    if (selectedBooking?.id === id) {
      setShowBookingDetails(false);
      setSelectedBooking(null);
    }
  }

  function toggleStatus(id) {
    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === id
          ? {
              ...booking,
              status:
                booking.status === 'Confirmed' ? 'Pending' : 'Confirmed',
            }
          : booking
      )
    );

    setSelectedBooking((prev) =>
      prev && prev.id === id
        ? {
            ...prev,
            status: prev.status === 'Confirmed' ? 'Pending' : 'Confirmed',
          }
        : prev
    );
  }

  // ============================================
  // MENU BUILDER FUNCTIONS
  // ============================================

  function toggleMenuItem(item) {
    setSelectedItems((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : [...prev, item]
    );
  }

  function removeMenuItem(item) {
    setSelectedItems((prev) => prev.filter((i) => i !== item));
  }

  const selectedByCategory = Object.entries(menuData)
    .map(([category, items]) => ({
      category,
      items: items.filter((item) => selectedItems.includes(item)),
    }))
    .filter((group) => group.items.length > 0);

  function generateMenu() {
    if (selectedItems.length === 0) {
      alert('Please select food items before generating the menu.');
      return;
    }

    setMenuGenerated(true);
  }

  function shareMenu() {
    const menuText = [
      'SAANVI MANVI CATERERS',
      'A ROYAL CELEBRATION',
      '',
      customerName ? `Menu for ${customerName}` : '',
      eventName ? `Event: ${eventName}` : '',
      menuDate ? `Date: ${formatDate(menuDate)}` : '',
      '',
      ...selectedByCategory.map((group) => {
        const symbol =
          group.category === 'Welcome Drinks'
            ? '🥂 '
            : group.category === 'Desserts'
              ? '🍨 '
              : '';

        return `${symbol}${group.category}\n${group.items.join('\n')}`;
      }),
    ].filter(Boolean).join('\n');

    window.open(
      `https://wa.me/?text=${encodeURIComponent(menuText)}`,
      '_blank'
    );
  }

  // ============================================
  // DASHBOARD
  // ============================================

  function Dashboard() {
    return (
      <>
        <PageHeading
          title="Dashboard"
          subtitle="Overview of your catering business"
        >
          <button className="primary" onClick={openNewBooking}>
            + New Booking
          </button>
        </PageHeading>

        <div className="stats">
          <StatCard title="Total Bookings" value={totalBookings} icon="▣" />
          <StatCard title="Confirmed" value={confirmedBookings} icon="✓" />
          <StatCard title="Pending" value={pendingBookings} icon="◷" />
          <StatCard
            title="Total Guests"
            value={totalGuests.toLocaleString('en-IN')}
            icon="♙"
          />
        </div>

        <div className="stats">
          <StatCard title="Today's Events" value={todaysEvents.length} icon="▤" />
          <StatCard title="Upcoming Events" value={upcomingEvents.length} icon="▥" />
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Upcoming Bookings</h3>
            <button
              className="link"
              onClick={() => setActivePage('Bookings')}
            >
              View all bookings →
            </button>
          </div>

          <BookingTable
            bookings={sortByNearestDate(bookings).slice(0, 5)}
            onEdit={openEditBooking}
            onDelete={deleteBooking}
            onToggleStatus={toggleStatus}
            onViewMenu={viewBookingDetails}
          />
        </div>
      </>
    );
  }

  // ============================================
  // BOOKINGS - CONFIRMED ONLY
  // ============================================

  function BookingsPage() {
    return (
      <>
        <PageHeading
          title="Bookings"
          subtitle="Manage your confirmed catering bookings"
        >
          <button className="primary" onClick={openNewBooking}>
            + New Booking
          </button>
        </PageHeading>

        <div className="card">
          <div className="card-head booking-head">
            <h3>Confirmed Bookings</h3>

            <input
              type="search"
              className="search"
              placeholder="Search name, phone or event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
          </div>

          <BookingTable
            bookings={filteredBookings}
            onEdit={openEditBooking}
            onDelete={deleteBooking}
            onToggleStatus={toggleStatus}
            onViewMenu={viewBookingDetails}
          />

          <p style={{ color: '#888', fontSize: '12px', marginTop: '12px' }}>
            Click a customer's name to view their booking details and selected menu.
          </p>
        </div>
      </>
    );
  }

  // ============================================
  // PENDING BOOKINGS
  // ============================================

  function PendingBookingsPage() {
    return (
      <>
        <PageHeading
          title="Pending Bookings"
          subtitle="Bookings waiting for confirmation"
        >
          <button className="primary" onClick={openNewBooking}>
            + New Booking
          </button>
        </PageHeading>

        <div className="card">
          <div className="card-head booking-head">
            <h3>Pending Bookings</h3>

            <input
              type="search"
              className="search"
              placeholder="Search pending bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
          </div>

          <BookingTable
            bookings={filteredPendingBookings}
            onEdit={openEditBooking}
            onDelete={deleteBooking}
            onToggleStatus={toggleStatus}
            onViewMenu={viewBookingDetails}
          />
        </div>
      </>
    );
  }

  // ============================================
  // TODAY'S EVENTS
  // ============================================

  function TodaysEventsPage() {
    return (
      <>
        <PageHeading
          title="Today's Events"
          subtitle={`Events scheduled for ${formatDate(today)}`}
        />

        <div className="card">
          <div className="card-head">
            <h3>Today's Event List</h3>
            <strong>{todaysEvents.length} Events</strong>
          </div>

          <BookingTable
            bookings={todaysEvents}
            onEdit={openEditBooking}
            onDelete={deleteBooking}
            onToggleStatus={toggleStatus}
            onViewMenu={viewBookingDetails}
          />
        </div>
      </>
    );
  }

  // ============================================
  // UPCOMING EVENTS
  // ============================================

  function UpcomingEventsPage() {
    return (
      <>
        <PageHeading
          title="Upcoming Events"
          subtitle="All future events arranged by nearest date"
        />

        <div className="card">
          <div className="card-head">
            <h3>Upcoming Event List</h3>
            <strong>{upcomingEvents.length} Events</strong>
          </div>

          <BookingTable
            bookings={upcomingEvents}
            onEdit={openEditBooking}
            onDelete={deleteBooking}
            onToggleStatus={toggleStatus}
            onViewMenu={viewBookingDetails}
          />
        </div>
      </>
    );
  }

  // ============================================
  // CUSTOMER BOOKING DETAILS AND MENU PAGE
  // ============================================

  function BookingDetailsPage() {
    if (!selectedBooking) return null;

    const booking =
      bookings.find((b) => b.id === selectedBooking.id) || selectedBooking;

    const customerMenu = booking.menuItems || [];

    const menuGroups = Object.entries(menuData)
      .map(([category, items]) => ({
        category,
        items: items.filter((item) => customerMenu.includes(item)),
      }))
      .filter((group) => group.items.length > 0);

    return (
      <div style={{ width: '100%' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px',
            marginBottom: '24px',
          }}
        >
          <div>
            <h1 style={{ margin: 0, color: '#292b3c' }}>
              Customer Booking Details
            </h1>
            <p style={{ color: '#777', marginTop: '7px' }}>
              Booking information and selected food menu
            </p>
          </div>

          <button className="secondary" onClick={backToBookings}>
            ← Back to Bookings
          </button>
        </div>

        <div className="card" style={{ marginBottom: '22px' }}>
          <div className="card-head">
            <h3>Customer Information</h3>
            <span
              className={`status ${
                booking.status === 'Confirmed' ? 'confirmed' : 'pending'
              }`}
            >
              {booking.status}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '22px',
            }}
          >
            {[
              ['Customer Name', booking.name],
              ['Phone Number', booking.phone],
              ['Event Type', booking.event],
              ['Event Date', formatDate(booking.date)],
              ['Meal', booking.meal || 'Lunch'],
              ['Number of Guests', booking.guests],
              ['Venue', booking.venue],
            ].map(([label, value]) => (
              <div key={label}>
                <p
                  style={{
                    color: '#888',
                    fontSize: '13px',
                    margin: '0 0 7px',
                  }}
                >
                  {label}
                </p>
                <strong style={{ color: '#292b3c', fontSize: '15px' }}>
                  {value || '-'}
                </strong>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '22px' }}>
            <button
              className="primary"
              onClick={() => openEditBooking(booking)}
            >
              Edit Booking
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3 style={{ marginBottom: '5px' }}>
                {booking.name}'s Food Menu
              </h3>
              <p style={{ color: '#888', fontSize: '13px', margin: 0 }}>
                Selected dishes for this event
              </p>
            </div>

            <span
              style={{
                background: '#f7f0e2',
                color: '#80632d',
                borderRadius: '20px',
                padding: '8px 13px',
                fontSize: '13px',
                fontWeight: '600',
              }}
            >
              {customerMenu.length} Items
            </span>
          </div>

          {customerMenu.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '35px 15px',
                background: '#fbf9f4',
                borderRadius: '10px',
              }}
            >
              <div style={{ fontSize: '35px', marginBottom: '10px' }}>
                ☷
              </div>

              <h3 style={{ color: '#555', margin: '0 0 8px' }}>
                No Menu Selected
              </h3>

              <p style={{ color: '#888', margin: '0 0 18px' }}>
                No food items have been added to this customer's booking yet.
              </p>

              <button
                className="primary"
                onClick={() => openEditBooking(booking)}
              >
                Add Food Menu
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '16px',
              }}
            >
              {menuGroups.map((group) => (
                <div
                  key={group.category}
                  style={{
                    border: '1px solid #eadfc9',
                    borderRadius: '10px',
                    padding: '18px',
                    background: '#fffdf9',
                  }}
                >
                  <h4
                    style={{
                      color: '#80632d',
                      margin: '0 0 13px',
                      paddingBottom: '10px',
                      borderBottom: '1px solid #eee4d2',
                    }}
                  >
                    {group.category}
                  </h4>

                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: '19px',
                      color: '#444',
                      lineHeight: '2',
                    }}
                  >
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {customerMenu.length > 0 && (
            <div style={{ marginTop: '22px' }}>
              <button
                className="primary"
                onClick={() => openEditBooking(booking)}
              >
                Edit Customer Menu
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================
  // REPORTS
  // ============================================

  function ReportsPage() {
    const eventCounts = {};

    bookings.forEach((booking) => {
      eventCounts[booking.event] =
        (eventCounts[booking.event] || 0) + 1;
    });

    return (
      <>
        <PageHeading
          title="Reports"
          subtitle="Booking summary and event statistics"
        />

        <div className="stats">
          <StatCard title="Bookings" value={totalBookings} icon="▣" />
          <StatCard title="Confirmed" value={confirmedBookings} icon="✓" />
          <StatCard title="Pending" value={pendingBookings} icon="◷" />
          <StatCard title="Guests" value={totalGuests} icon="♙" />
        </div>

        <div className="card">
          <h3 className="section-title">Events by Type</h3>

          {Object.entries(eventCounts).length === 0 ? (
            <p className="empty">No booking information available.</p>
          ) : (
            Object.entries(eventCounts).map(([name, count]) => (
              <div className="report" key={name}>
                <div className="report-label">
                  <span>{name}</span>
                  <strong>{count}</strong>
                </div>

                <div className="bar-bg">
                  <div
                    className="bar"
                    style={{
                      width: `${(count / totalBookings) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </>
    );
  }

  // ============================================
  // SEPARATE BOOKING MENU SELECTION PAGE
  // ============================================

  function BookingMenuPage() {
    return (
      <div style={{ width: '100%' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px',
            marginBottom: '24px',
          }}
        >
          <div>
            <h1 style={{ margin: 0, color: '#292b3c' }}>
              Select Event Menu
            </h1>
            <p style={{ color: '#777', marginTop: '7px' }}>
              Choose food categories and select dishes for this booking.
            </p>
          </div>

          <button className="secondary" onClick={returnToBooking}>
            ← Back to Booking
          </button>
        </div>

        <div
          className="booking-menu-page-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(190px, 260px) minmax(0, 1fr)',
            gap: '22px',
            alignItems: 'start',
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: '15px' }}>
              Food Categories
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {Object.keys(menuData).map((category) => {
                const categoryCount = menuData[category].filter(
                  (item) => bookingMenuItems.includes(item)
                ).length;

                const isActive = bookingMenuCategory === category;

                return (
                  <button
                    type="button"
                    key={category}
                    onClick={() => setBookingMenuCategory(category)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: isActive ? '1px solid #b49454' : '1px solid #eee',
                      background: isActive ? '#f7f0e2' : '#fff',
                      color: isActive ? '#80632d' : '#454545',
                      fontWeight: isActive ? '700' : '500',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{category}</span>

                    {categoryCount > 0 && (
                      <span
                        style={{
                          background: '#b49454',
                          color: '#fff',
                          borderRadius: '20px',
                          padding: '2px 8px',
                          fontSize: '12px',
                        }}
                      >
                        {categoryCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '22px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                marginBottom: '20px',
              }}
            >
              <div>
                <h2 style={{ margin: 0, color: '#292b3c' }}>
                  {bookingMenuCategory}
                </h2>
                <p style={{ color: '#888', margin: '6px 0 0' }}>
                  Select the dishes you want to include.
                </p>
              </div>

              <span
                style={{
                  background: '#f7f0e2',
                  color: '#80632d',
                  borderRadius: '20px',
                  padding: '8px 13px',
                  fontSize: '13px',
                  fontWeight: '600',
                }}
              >
                {menuData[bookingMenuCategory].filter(
                  (item) => bookingMenuItems.includes(item)
                ).length} selected
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '12px',
              }}
            >
              {menuData[bookingMenuCategory].map((item) => {
                const checked = bookingMenuItems.includes(item);

                return (
                  <label
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '15px',
                      borderRadius: '9px',
                      border: checked ? '1px solid #b49454' : '1px solid #e8e8e8',
                      background: checked ? '#fbf7ee' : '#fff',
                      cursor: 'pointer',
                      minHeight: '52px',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBookingMenuItem(item)}
                      style={{
                        width: '17px',
                        height: '17px',
                        accentColor: '#a8894d',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    />

                    <span style={{ color: '#333', fontSize: '14px' }}>
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>

            <div
              style={{
                marginTop: '25px',
                paddingTop: '18px',
                borderTop: '1px solid #eee',
              }}
            >
              <h3 style={{ marginTop: 0 }}>
                Selected Menu Items ({bookingMenuItems.length})
              </h3>

              {bookingMenuItems.length === 0 ? (
                <p style={{ color: '#999' }}>
                  No food items selected yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '9px' }}>
                  {bookingMenuItems.map((item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => toggleBookingMenuItem(item)}
                      title="Remove item"
                      style={{
                        border: '1px solid #d9c69e',
                        borderRadius: '20px',
                        padding: '7px 12px',
                        background: '#fbf7ee',
                        color: '#755b2b',
                        cursor: 'pointer',
                      }}
                    >
                      {item} ×
                    </button>
                  ))}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginTop: '22px',
                }}
              >
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setBookingMenuItems([])}
                >
                  Clear All Items
                </button>

                <button
                  type="button"
                  className="primary"
                  onClick={returnToBooking}
                >
                  Continue to Booking →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MENU BUILDER
  // ============================================

  function MenusPage() {
    return (
      <>
        <PageHeading
          title="Menu Builder"
          subtitle="Create an elegant event menu by selecting food items"
        />

        <div className="menu-builder">
          <div className="card builder">
            <h3>Menu Details</h3>

            <label>Customer Name</label>
            <input
              placeholder="Enter customer name"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setMenuGenerated(false);
              }}
            />

            <label>Event Type</label>
            <select
              value={eventName}
              onChange={(e) => {
                setEventName(e.target.value);
                setMenuGenerated(false);
              }}
            >
              <option>Wedding</option>
              <option>Reception</option>
              <option>Engagement</option>
              <option>Birthday Party</option>
              <option>Corporate Event</option>
              <option>Housewarming</option>
              <option>Other</option>
            </select>

            <label>Event Date</label>
            <input
              type="date"
              value={menuDate}
              onChange={(e) => {
                setMenuDate(e.target.value);
                setMenuGenerated(false);
              }}
            />

            <h4>Food Categories</h4>

            <div className="category-list">
              {Object.keys(menuData).map((name) => (
                <button
                  key={name}
                  className={selectedCategory === name ? 'selected' : ''}
                  onClick={() => setSelectedCategory(name)}
                >
                  {name}
                </button>
              ))}
            </div>

            <h4>{selectedCategory}</h4>

            <div className="food-list">
              {menuData[selectedCategory].map((item) => (
                <label className="food" key={item}>
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item)}
                    onChange={() => {
                      toggleMenuItem(item);
                      setMenuGenerated(false);
                    }}
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>

            <h4>Selected Items ({selectedItems.length})</h4>

            <div className="chips">
              {selectedItems.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    removeMenuItem(item);
                    setMenuGenerated(false);
                  }}
                  title="Remove item"
                >
                  {item} ×
                </button>
              ))}
            </div>

            <div className="button-row">
              <button className="primary" onClick={generateMenu}>
                Generate Menu
              </button>

              <button
                className="secondary"
                onClick={() => {
                  setSelectedItems([]);
                  setMenuGenerated(false);
                }}
              >
                Clear Items
              </button>
            </div>
          </div>

          <div className="preview">
            <h3>Menu Preview</h3>

            {!menuGenerated ? (
              <div className="placeholder">
                <span>✦</span>
                <h3>Your Royal Menu</h3>
                <p>
                  Select food items from the categories and click
                  Generate Menu to create your invitation-style menu.
                </p>
              </div>
            ) : (
              <>
                <div className="invitation" id="print-menu">
                  <div className="ornament" aria-hidden="true">
                    <svg
                      viewBox="0 0 180 180"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M0 0 H135 C75 0 0 75 0 135 V0Z"
                        fill="#E9D8B4"
                        opacity="0.28"
                      />
                      <path
                        d="M10 10 H100 C55 10 10 55 10 100 V10"
                        stroke="#B49454"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M10 38 C40 38 38 10 65 10 M10 65 C65 65 65 10 90 10"
                        stroke="#B49454"
                        strokeWidth="1"
                        opacity="0.7"
                      />
                      <path
                        d="M10 10 C25 30 35 30 50 10 M10 10 C30 20 30 35 10 50"
                        stroke="#B49454"
                        strokeWidth="1"
                      />
                      <path
                        d="M22 22 Q40 5 55 22 Q40 35 22 22Z"
                        fill="#B49454"
                        opacity="0.65"
                      />
                      <circle cx="12" cy="12" r="2.5" fill="#B49454" />
                    </svg>
                  </div>

                  <div className="invitation-content">
                    <p className="brand">SAANVI MANVI</p>
                    <p className="brand-sub">CATERERS</p>
                    <div className="gold-star">✦</div>
                    <p className="royal-label">
                      A CELEBRATION OF TOGETHERNESS
                    </p>
                    <h1>A ROYAL CELEBRATION</h1>

                    {customerName && (
                      <p className="for-customer">
                        Specially prepared for {customerName}
                      </p>
                    )}

                    {menuDate && (
                      <p className="inv-date">{formatDate(menuDate)}</p>
                    )}

                    <p className="menu-heading">THE MENU</p>

                    {selectedByCategory.map((group) => (
                      <div className="inv-category" key={group.category}>
                        <h3>
                          {group.category === 'Welcome Drinks'
                            ? '🥂 '
                            : group.category === 'Desserts'
                              ? '🍨 '
                              : ''}
                          {group.category.toUpperCase()}
                        </h3>

                        {group.items.map((item) => (
                          <p className="inv-item" key={item}>
                            {item}
                          </p>
                        ))}
                      </div>
                    ))}

                    <div className="inv-closing">
                      Crafted with love, served with elegance.
                      <strong>SAANVI MANVI CATERERS</strong>
                    </div>
                  </div>
                </div>

                <div className="preview-buttons">
                  <button
                    className="primary"
                    onClick={() => window.print()}
                  >
                    Print / Save PDF
                  </button>

                  <button className="whatsapp" onClick={shareMenu}>
                    Share on WhatsApp
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  // ============================================
  // PAGE ROUTING
  // ============================================

  let pageContent;

  if (showBookingDetails) {
    pageContent = <BookingDetailsPage />;
  } else if (showBookingMenuPage) {
    pageContent = <BookingMenuPage />;
  } else if (activePage === 'Dashboard') {
    pageContent = <Dashboard />;
  } else if (activePage === 'Bookings') {
    // Direct function call prevents the search input from remounting.
    pageContent = BookingsPage();
  } else if (activePage === 'Pending Bookings') {
    // Direct function call prevents the search input from remounting.
    pageContent = PendingBookingsPage();
  } else if (activePage === "Today's Events") {
    pageContent = <TodaysEventsPage />;
  } else if (activePage === 'Upcoming Events') {
    pageContent = <UpcomingEventsPage />;
  } else if (activePage === 'Menus') {
    pageContent = <MenusPage />;
  } else if (activePage === 'Customers') {
    pageContent = <CustomersPage customers={customers} />;
  } else {
    pageContent = <ReportsPage />;
  }

  // ============================================
  // MAIN LAYOUT
  // ============================================

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <h2>SAANVI MANVI</h2>
          <small>CATERING MANAGEMENT</small>
        </div>

        <div className="nav-caption">MAIN MENU</div>

        <nav className="navigation">
          {pages.map((item) => (
            <button
              key={item.name}
              className={`nav ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => {
                setActivePage(item.name);
                setSearch('');
                setShowBookingMenuPage(false);
                setShowBookingDetails(false);
                setSelectedBooking(null);
                setShowForm(false);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.name}</span>
            </button>
          ))}
        </nav>

        <footer>
          <div className="sidebar-footer-brand">SAANVI MANVI</div>
          <span>Catering Management</span>
        </footer>
      </aside>

      <main className="main">
        <header className="topbar">
          <span className="topbar-label">
            Catering Management System
          </span>

          <div className="admin">
            <b>A</b>
            <div>
              <strong>Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        <div className="content">
          {pageContent}
        </div>

        {!showBookingMenuPage && !showBookingDetails && (
          <footer className="app-footer">
            SAANVI MANVI CATERERS · CATERING MANAGEMENT
          </footer>
        )}
      </main>

      {/* BOOKING FORM */}

      {showForm && (
        <div className="overlay" onClick={() => setShowForm(false)}>
          <form
            className="modal"
            onSubmit={saveBooking}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h2>{editId !== null ? 'Edit Booking' : 'New Booking'}</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <label>Customer Name</label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Enter customer name"
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setForm({ ...form, phone: e.target.value });
                setPhoneError('');
              }}
              placeholder="Enter 10-digit phone number"
              required
            />

            {phoneError && <p className="error">{phoneError}</p>}

            <label>Event Type</label>
            <select
              value={form.event}
              onChange={(e) =>
                setForm({ ...form, event: e.target.value })
              }
              required
            >
              <option value="">Select event</option>
              <option>Wedding</option>
              <option>Reception</option>
              <option>Engagement</option>
              <option>Birthday Party</option>
              <option>Corporate Event</option>
              <option>Housewarming</option>
              <option>Other</option>
            </select>

            <label>Event Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({ ...form, date: e.target.value })
              }
              required
            />

            <label>Meal Selection</label>
            <select
              value={form.meal}
              onChange={(e) =>
                setForm({ ...form, meal: e.target.value })
              }
              required
            >
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
            </select>

            <label>Number of Guests</label>
            <input
              type="number"
              min="1"
              value={form.guests}
              onChange={(e) =>
                setForm({ ...form, guests: e.target.value })
              }
              placeholder="Enter number of guests"
              required
            />

            <label>Venue</label>
            <input
              value={form.venue}
              onChange={(e) =>
                setForm({ ...form, venue: e.target.value })
              }
              placeholder="Enter event venue"
              required
            />

            <label>Booking Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
              required
            >
              <option value="Confirmed">Booked (Confirmed)</option>
              <option value="Pending">Pending</option>
            </select>

            <div
              style={{
                marginTop: '20px',
                padding: '16px',
                background: '#fbf7ee',
                border: '1px solid #e5d5b5',
                borderRadius: '9px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <strong style={{ color: '#755b2b' }}>
                    Event Menu
                  </strong>
                  <p style={{ margin: '5px 0 0', color: '#777', fontSize: '13px' }}>
                    {bookingMenuItems.length} food items selected
                  </p>
                </div>

                <button
                  type="button"
                  className="primary"
                  onClick={openBookingMenuPage}
                >
                  ☷ Select Menu
                </button>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary">
                {editId !== null ? 'Update Booking' : 'Save Booking'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
