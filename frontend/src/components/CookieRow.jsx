import { Link } from 'react-router-dom';

function CookieRow({ cookie, quantity, onAdd, onRemove }) {
  return (
    <tr>
      <td data-label="Flavor">
        <Link to={`/cookies/${cookie.id}`}>{cookie.name}</Link>
      </td>
      <td data-label="Description">{cookie.description}</td>
      <td data-label="Price">${cookie.price.toFixed(2)}</td>
      <td data-label="Order">
        <div className="qty-controls">
          <button type="button" onClick={() => onRemove(cookie.id)} disabled={quantity === 0}>−</button>
          <span className="qty">{quantity}</span>
          <button type="button" onClick={() => onAdd(cookie.id)}>+</button>
        </div>
      </td>
    </tr>
  );
}

export default CookieRow;