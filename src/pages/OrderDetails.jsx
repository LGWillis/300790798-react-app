import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cancelOrder, getOrder } from '../api';
import { statusLabel } from '../orderUtils';
import AccessDenied from '../components/AccessDenied';
import NotFound from './NotFound';

function OrderDetails({ onSessionExpired }) {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    let ignore = false;

    getOrder(id)
      .then((data) => {
        if (!ignore) setOrder(data);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 401) {
          onSessionExpired();
        } else {
          setFailure({ status: err.status, message: err.message });
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id, onSessionExpired]);

  async function handleCancel() {
    setCancelError('');
    setCancelling(true);

    try {
      const result = await cancelOrder(order.id);
      setOrder((current) => ({ ...current, status: result.status }));
      setConfirmingCancel(false);
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired();
        return;
      }
      setCancelError(
        err.status === 403 ? 'You can only cancel your own orders.' : err.message
      );
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <section id="order-details">
        <p role="status">Loading order...</p>
      </section>
    );
  }

  if (failure?.status === 403) {
    return (
      <AccessDenied message="You're logged in, but this order belongs to a different account, so you can't view it." />
    );
  }

  if (failure?.status === 404) {
    return <NotFound message={`There is no order #${id}.`} />;
  }

  if (failure) {
    return (
      <section id="order-details">
        <h2>Could Not Load Order</h2>
        <p className="form-message error" role="alert">
          {failure.message}
        </p>
        <p><Link to="/my-orders">Back to My Orders</Link></p>
      </section>
    );
  }

  if (!order) {
    // A 401 was handled above and the guard is about to redirect to login
    return null;
  }

  return (
    <section id="order-details">
      <h2>Order #{order.id}</h2>
      <p>Placed {new Date(order.createdAt).toLocaleString()}</p>
      <p><strong>Status:</strong> {statusLabel(order.status)}</p>

      <ul className="cookie-list">
        {order.items.map((item) => (
          <li key={item.cookieId}>
            {item.quantity} × {item.name} — $
            {(item.quantity * item.unitPrice).toFixed(2)}
          </li>
        ))}
      </ul>

      <p><strong>Total:</strong> ${order.total.toFixed(2)}</p>

      {order.status === 'placed' && (
        <div className="order-actions">
          {confirmingCancel ? (
            <>
              <strong>Cancel this order? This can't be undone.</strong>
              <button type="button" onClick={handleCancel} disabled={cancelling}>
                {cancelling ? 'Cancelling...' : 'Yes, cancel order'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingCancel(false)}
                disabled={cancelling}
              >
                Keep order
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirmingCancel(true)}>
              Cancel Order
            </button>
          )}
        </div>
      )}

      {cancelError && (
        <p className="form-message error" role="alert">
          {cancelError}
        </p>
      )}

      <p><Link to="/my-orders">← Back to My Orders</Link></p>
    </section>
  );
}

export default OrderDetails;