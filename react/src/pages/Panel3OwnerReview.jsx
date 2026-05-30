import { useState, useEffect } from 'react';
import { getMenu, patchDish, ownerSubmit } from '../mock/mockApi';
import './Panel3OwnerReview.css';

function Panel3OwnerReview() {
  const [dishes, setDishes] = useState([]);
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openedDishes, setOpenedDishes] = useState(new Set());
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [modifiedIds, setModifiedIds] = useState(new Set());
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitState, setSubmitState] = useState('idle'); // idle | submitting | submitted
  const [showAddDish, setShowAddDish] = useState(false);
  const [newDish, setNewDish] = useState({
    name: '',
    ingredients: '',
    price: '',
    qty: '',
    description: '',
  });

  useEffect(() => {
    getMenu('fitshield_job_001').then((data) => {
      setMenu(data);
      setDishes(data.dishes);
      setLoading(false);
    });
  }, []);

  const reviewedCount = openedDishes.size;
  const totalCount = dishes.length;
  const allReviewed = reviewedCount >= totalCount && totalCount > 0;

  const openDish = (dish_id) => {
    setOpenedDishes((prev) => new Set([...prev, dish_id]));
    const dish = dishes.find((d) => d.dish_id === dish_id);
    setEditingId(dish_id);
    setEditData({
      name: dish.name,
      ingredients: dish.ingredients.join(', '),
      price: dish.price,
      qty: dish.qty,
      description: dish.description,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = async (dish_id) => {
    setSavingId(dish_id);
    const updated = {
      name: editData.name,
      ingredients: editData.ingredients.split(',').map((i) => i.trim()),
      price: Number(editData.price),
      qty: Number(editData.qty),
      description: editData.description,
    };
    await patchDish('fitshield_job_001', dish_id, updated);
    setDishes((prev) => prev.map((d) => (d.dish_id === dish_id ? { ...d, ...updated } : d)));
    setModifiedIds((prev) => new Set([...prev, dish_id]));
    setSavingId(null);
    setEditingId(null);
  };

  const deleteDish = (dish_id) => {
    setDishes((prev) => prev.filter((d) => d.dish_id !== dish_id));
    setOpenedDishes((prev) => {
      const s = new Set(prev);
      s.delete(dish_id);
      return s;
    });
    setModifiedIds((prev) => {
      const s = new Set(prev);
      s.delete(dish_id);
      return s;
    });
    setDeletingId(null);
  };

  const addDish = () => {
    const dish = {
      dish_id: `d_owner_${Date.now()}`,
      name: newDish.name,
      ingredients: newDish.ingredients.split(',').map((i) => i.trim()),
      price: Number(newDish.price),
      qty: Number(newDish.qty) || 1,
      description: newDish.description,
      nutrition: { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
      tags: [],
      ocr_confidence: 1.0,
      edited_by_admin: false,
    };
    setDishes((prev) => [...prev, dish]);
    setOpenedDishes((prev) => new Set([...prev, dish.dish_id]));
    setModifiedIds((prev) => new Set([...prev, dish.dish_id]));
    setShowAddDish(false);
    setNewDish({ name: '', ingredients: '', price: '', qty: '', description: '' });
  };

  const handleSubmit = async () => {
    setShowConfirm(false);
    setSubmitState('submitting');
    await ownerSubmit('fitshield_job_001');
    setSubmitState('submitted');
  };

  // ── Submitted success screen ──
  if (submitState === 'submitted') {
    return (
      <div className='p3-success'>
        <div className='p3-success-icon'>✓</div>
        <h2>Menu Submitted!</h2>
        <p>Your menu is with our team for final check</p>
      </div>
    );
  }

  // ── Submitting loader ──
  if (submitState === 'submitting') {
    return (
      <div className='p3-success'>
        <div className='p3-submitting-spinner' />
        <p>Submitting your menu...</p>
      </div>
    );
  }

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className='p3-container'>
        {[1, 2, 3].map((i) => (
          <div key={i} className='p3-skeleton' />
        ))}
      </div>
    );
  }

  return (
    <div className='p3-container'>
      {/* Header */}
      <div className='p3-header'>
        <div>
          <h2 className='p3-title'>Your Menu — {menu.restaurant.name}</h2>
          <p className='p3-subtitle'>Review each dish before submitting</p>
        </div>
        <button className='p3-add-btn' onClick={() => setShowAddDish(true)}>
          + Add Dish
        </button>
      </div>

      {/* Progress bar */}
      <div className='p3-progress-wrap'>
        <div className='p3-progress-label'>
          <span>
            {reviewedCount} of {totalCount} dishes reviewed
          </span>
          {!allReviewed && (
            <span className='p3-progress-hint'>{totalCount - reviewedCount} remaining</span>
          )}
        </div>
        <div className='p3-progress-bar'>
          <div
            className='p3-progress-fill'
            style={{ width: `${totalCount > 0 ? (reviewedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Dish list */}
      <div className='p3-dish-list'>
        {dishes.map((dish) => {
          const isReviewed = openedDishes.has(dish.dish_id);
          const isModified = modifiedIds.has(dish.dish_id);
          const isEditing = editingId === dish.dish_id;

          return (
            <div
              key={dish.dish_id}
              className={`p3-dish-card ${isReviewed ? 'reviewed' : 'unreviewed'}`}
            >
              {/* Card header */}
              <div className='p3-card-header'>
                <div className='p3-card-title-row'>
                  <span className='p3-dish-name'>{dish.name}</span>
                  <div className='p3-card-badges'>
                    {isModified && <span className='p3-modified-badge'>modified</span>}
                    {isReviewed && <span className='p3-reviewed-badge'>✓ reviewed</span>}
                  </div>
                </div>
                <div className='p3-card-actions'>
                  {!isEditing && (
                    <>
                      <button className='p3-open-btn' onClick={() => openDish(dish.dish_id)}>
                        {isReviewed ? 'Edit' : 'Review'}
                      </button>
                      <button className='p3-delete-btn' onClick={() => setDeletingId(dish.dish_id)}>
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Collapsed view */}
              {!isEditing && (
                <div className='p3-card-preview'>
                  <span className='p3-preview-price'>₹{dish.price}</span>
                  <span className='p3-preview-qty'>Qty: {dish.qty}</span>
                  <span className='p3-preview-ingredients'>
                    {dish.ingredients.slice(0, 3).join(', ')}
                    {dish.ingredients.length > 3 ? '...' : ''}
                  </span>
                  <div className='p3-tags'>
                    {dish.tags.map((t) => (
                      <span key={t} className='p3-tag'>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Edit form */}
              {isEditing && (
                <div className='p3-edit-form'>
                  <div className='p3-form-row'>
                    <label>Name</label>
                    <input
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    />
                  </div>
                  <div className='p3-form-row'>
                    <label>Ingredients</label>
                    <input
                      value={editData.ingredients}
                      onChange={(e) => setEditData({ ...editData, ingredients: e.target.value })}
                      placeholder='comma separated'
                    />
                  </div>
                  <div className='p3-form-two-col'>
                    <div className='p3-form-row'>
                      <label>Price (₹)</label>
                      <input
                        type='number'
                        value={editData.price}
                        onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                      />
                    </div>
                    <div className='p3-form-row'>
                      <label>Quantity</label>
                      <input
                        type='number'
                        value={editData.qty}
                        onChange={(e) => setEditData({ ...editData, qty: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className='p3-form-row'>
                    <label>Description</label>
                    <input
                      value={editData.description}
                      onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    />
                  </div>
                  <div className='p3-nutrition-note'>🔒 Nutrition is managed by Fitshield</div>
                  <div className='p3-form-actions'>
                    <button
                      className='p3-save-btn'
                      onClick={() => saveEdit(dish.dish_id)}
                      disabled={savingId === dish.dish_id}
                    >
                      {savingId === dish.dish_id ? 'Saving...' : 'Save'}
                    </button>
                    <button className='p3-cancel-btn' onClick={cancelEdit}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit FAB */}
      <div className='p3-fab-wrap'>
        {!allReviewed && (
          <p className='p3-fab-hint'>
            Review {totalCount - reviewedCount} more dish
            {totalCount - reviewedCount !== 1 ? 'es' : ''} to enable submit
          </p>
        )}
        <button
          className='p3-submit-btn'
          disabled={!allReviewed}
          onClick={() => setShowConfirm(true)}
        >
          Submit for Final Review
        </button>
      </div>

      {/* Delete confirmation */}
      {deletingId && (
        <div className='p3-overlay'>
          <div className='p3-dialog'>
            <p>
              Remove <strong>{dishes.find((d) => d.dish_id === deletingId)?.name}</strong> from your
              menu?
            </p>
            <div className='p3-dialog-actions'>
              <button className='p3-delete-btn' onClick={() => deleteDish(deletingId)}>
                Remove
              </button>
              <button className='p3-cancel-btn' onClick={() => setDeletingId(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit confirmation */}
      {showConfirm && (
        <div className='p3-overlay'>
          <div className='p3-dialog'>
            <h4>Ready to submit?</h4>
            <p>
              You've reviewed all <strong>{totalCount}</strong> dishes with{' '}
              <strong>{modifiedIds.size}</strong> modification{modifiedIds.size !== 1 ? 's' : ''}.
            </p>
            <div className='p3-dialog-actions'>
              <button className='p3-submit-btn' onClick={handleSubmit}>
                Yes, Submit
              </button>
              <button className='p3-cancel-btn' onClick={() => setShowConfirm(false)}>
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add dish dialog */}
      {showAddDish && (
        <div className='p3-overlay'>
          <div className='p3-dialog'>
            <h4>Add a Missing Dish</h4>
            <div className='p3-edit-form'>
              <div className='p3-form-row'>
                <label>Name</label>
                <input
                  value={newDish.name}
                  onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                />
              </div>
              <div className='p3-form-row'>
                <label>Ingredients</label>
                <input
                  value={newDish.ingredients}
                  onChange={(e) => setNewDish({ ...newDish, ingredients: e.target.value })}
                  placeholder='comma separated'
                />
              </div>
              <div className='p3-form-two-col'>
                <div className='p3-form-row'>
                  <label>Price (₹)</label>
                  <input
                    type='number'
                    value={newDish.price}
                    onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
                  />
                </div>
                <div className='p3-form-row'>
                  <label>Quantity</label>
                  <input
                    type='number'
                    value={newDish.qty}
                    onChange={(e) => setNewDish({ ...newDish, qty: e.target.value })}
                  />
                </div>
              </div>
              <div className='p3-form-row'>
                <label>Description</label>
                <input
                  value={newDish.description}
                  onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
                />
              </div>
            </div>
            <div className='p3-dialog-actions'>
              <button className='p3-save-btn' onClick={addDish} disabled={!newDish.name}>
                Add
              </button>
              <button className='p3-cancel-btn' onClick={() => setShowAddDish(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Panel3OwnerReview;
